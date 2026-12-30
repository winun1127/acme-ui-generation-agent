import { streamText, type ModelMessage } from "ai";
import { z } from "zod";
import { admit, admitTurn, configured, sign, verify } from "~/lib/agent/guard";
import { hasModel, keepReasoning, model, models, reasoning, temperature } from "~/lib/agent/model";
import { systemPrompt } from "~/lib/agent/prompt";
import { limits, type AgentEvent, type ErrorCode } from "~/lib/agent/protocol";
import { tools } from "~/lib/agent/tools";

export const maxDuration = 300;

const Body = z.object({
  history: z.array(z.any()).max(400),
  token: z.string().max(400).nullable(),
  lang: z.enum(["ko", "en"]),
  user: z.object({
    text: z.string().trim().min(1).max(limits.promptChars),
    image: z.object({ mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]), data: z.string().max(limits.imageBytes * 1.4).regex(/^[A-Za-z0-9+/=]+$/) }).optional(),
    files: z.array(z.string().regex(/^\/src\/[\w./-]{1,80}$/)).max(30),
  }).optional(),
  results: z.array(z.object({ id: z.string().max(200), name: z.string().max(60), output: z.string().max(limits.resultChars), failed: z.boolean().optional() })).max(20).optional(),
});

const fail = (code: ErrorCode, status: number) => Response.json({ t: "error", code } satisfies AgentEvent, { status });

/** 한도에 걸린 오류라면 몇 초 뒤에 다시 부를 수 있는지 돌려줍니다. */
function retryAfter(e: unknown) {
  const { statusCode, message = "" } = e as { statusCode?: number; message?: string };
  if (statusCode !== 429 && !/rate limit/i.test(message)) return null;
  return Math.min(65, Number(message.match(/retry after (\d+)s/i)?.[1] ?? 20) + 1);
}
const pause = (s: number, signal: AbortSignal) => new Promise<void>((done) => {
  const timer = setTimeout(done, s * 1000);
  signal.addEventListener("abort", () => { clearTimeout(timer); done(); }, { once: true });
});

export async function POST(req: Request) {
  if (!hasModel || !configured()) return fail("off", 503);
  const origin = req.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.get("host"))) return fail("bad", 403);
  const raw = await req.text();
  if (raw.length > limits.historyBytes + limits.imageBytes * 1.4) return fail("long", 413);
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return fail("bad", 400); }
  const parsed = Body.safeParse(json);
  if (!parsed.success) return fail("bad", 400);
  const { history, token, user, results, lang } = parsed.data;

  const state = verify(history, token);
  if (!state || !!user === !!results) return fail("bad", 400);

  let step = state.step + 1;
  let left: number | null = null;
  const headers = new Headers({ "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" });
  const added: ModelMessage[] = [];

  /* 직전 턴이 도구 호출로 끝났다면 그 호출 하나하나에 결과가 있어야 합니다. */
  const last = history.at(-1) as ModelMessage | undefined;
  const calls = last?.role === "assistant" && Array.isArray(last.content) ? last.content.filter((p) => p.type === "tool-call") : [];
  if (results) {
    if (!calls.length || calls.length !== results.length || !calls.every((c) => results.some((r) => r.id === c.toolCallId))) return fail("bad", 400);
    if (step > limits.steps) return fail("steps", 429);
    added.push({
      role: "tool",
      content: calls.map((c) => {
        const r = results.find((x) => x.id === c.toolCallId)!;
        return { type: "tool-result", toolCallId: c.toolCallId, toolName: c.toolName, output: { type: r.failed ? "error-text" : "text", value: r.output } };
      }),
    });
  } else if (user) {
    if (calls.length) return fail("bad", 400);
    if (JSON.stringify(history).length > limits.historyBytes) return fail("long", 413);
    const pass = await admit(req);
    if (!pass.ok) return fail(pass.code, 429);
    headers.append("set-cookie", pass.cookie);
    left = pass.left;
    step = 1;
    const note = !history.length && user.files.length ? `\n\n(The project already has these files: ${user.files.join(", ")}. Read them before changing anything.)` : "";
    added.push({
      role: "user",
      content: [
        ...(user.image ? [{ type: "file" as const, mediaType: user.image.mediaType, data: { type: "data" as const, data: user.image.data } }] : []),
        { type: "text", text: `${user.text}${note}\n\n(Interface and reply language: ${lang === "ko" ? "Korean" : "English"}, unless the request is written in another language.)` },
      ],
    });
  }

  if (!(await admitTurn(req, limits.steps))) return fail("visitor", 429);

  const messages = [...history, ...added] as ModelMessage[];
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: AgentEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
      let used = models[0];
      /* 아무것도 보내기 전에 막혔을 때만 다시 부릅니다. 모델마다 한 번씩, 많아야 세 바퀴 돕니다. */
      const run = async (id: string) => {
        used = id;
        let started = false;
        const result = streamText({
          model: model(id), instructions: systemPrompt, messages, tools, reasoning, temperature: temperature(id),
          maxOutputTokens: limits.outputTokens, maxRetries: 0, abortSignal: req.signal,
          onError: () => {},
        });
        let thinking = false;
        for await (const part of result.stream) {
          if (part.type === "error") throw Object.assign(new Error((part.error as Error)?.message ?? "unknown"), { statusCode: (part.error as { statusCode?: number })?.statusCode, started });
          if (/^(reasoning|text|tool)-/.test(part.type)) started = true;
          if (part.type === "reasoning-delta") { if (!thinking) send({ t: "think" }); thinking = true; }
          else if (part.type === "text-delta") send({ t: "text", d: part.text });
          else if (part.type === "tool-input-start") send({ t: "tool", id: part.id, name: part.toolName });
          else if (part.type === "tool-input-delta") send({ t: "args", id: part.id, d: part.delta });
          else if (part.type === "tool-call") send({ t: "call", id: part.toolCallId, name: part.toolName, input: part.input });
        }
        const [reply, finish, usage] = await Promise.all([result.responseMessages, result.finishReason, result.usage]);
        const clean = reply
          .filter((m) => m.role === "assistant")
          .map((m) => (keepReasoning || typeof m.content === "string" ? m : { ...m, content: m.content.filter((p) => p.type !== "reasoning") }));
        const append = JSON.parse(JSON.stringify([...added, ...clean])) as ModelMessage[];
        console.log(JSON.stringify({ at: "agent", step, finish, model: id, input: usage.inputTokens, output: usage.outputTokens }));
        send({ t: "end", append, token: sign([...history, ...append], step), finish, left, tokens: { input: usage.inputTokens ?? 0, output: usage.outputTokens ?? 0 } });
      };
      try {
        for (let round = 0; ; round++) {
          let wait = Infinity;
          for (const id of models) {
            try { await run(id); wait = 0; break; } catch (e) {
              const s = (e as { started?: boolean }).started ? null : retryAfter(e);
              if (s === null || req.signal.aborted) throw e;
              wait = Math.min(wait, s);
            }
          }
          if (!wait) break;
          if (round === 2) throw Object.assign(new Error("rate limited"), { statusCode: 429 });
          send({ t: "wait", s: wait });
          await pause(wait, req.signal);
        }
      } catch (e) {
        if (!req.signal.aborted) {
          const status = (e as { statusCode?: number }).statusCode;
          console.error(JSON.stringify({ at: "agent", step, model: used, status, message: e instanceof Error ? e.message.slice(0, 300) : "unknown" }));
          send({ t: "error", code: status === 402 ? "budget" : retryAfter(e) ? "busy" : "model" });
        }
      }
      try { controller.close(); } catch { /* 방문자가 먼저 연결을 끊은 경우 */ }
    },
  });
  return new Response(body, { headers });
}
