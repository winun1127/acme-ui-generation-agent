import { streamText, type ModelMessage } from "ai";
import { z } from "zod";
import { admit, admitTurn, configured, sign, verify } from "~/lib/agent/guard";
import { hasModel, keepReasoning, model, reasoning } from "~/lib/agent/model";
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
      try {
        const result = streamText({
          model: model(), instructions: systemPrompt, messages, tools, reasoning,
          maxOutputTokens: limits.outputTokens, maxRetries: 1, abortSignal: req.signal,
          onError: () => {},
        });
        let thinking = false;
        for await (const part of result.stream) {
          if (part.type === "reasoning-delta") { if (!thinking) send({ t: "think" }); thinking = true; }
          else if (part.type === "text-delta") send({ t: "text", d: part.text });
          else if (part.type === "tool-input-start") send({ t: "tool", id: part.id, name: part.toolName });
          else if (part.type === "tool-input-delta") send({ t: "args", id: part.id, d: part.delta });
          else if (part.type === "tool-call") send({ t: "call", id: part.toolCallId, name: part.toolName, input: part.input });
          else if (part.type === "error") throw part.error;
        }
        const [reply, finish, usage] = await Promise.all([result.responseMessages, result.finishReason, result.usage]);
        const clean = reply
          .filter((m) => m.role === "assistant")
          .map((m) => (keepReasoning || typeof m.content === "string" ? m : { ...m, content: m.content.filter((p) => p.type !== "reasoning") }));
        const append = JSON.parse(JSON.stringify([...added, ...clean])) as ModelMessage[];
        console.log(JSON.stringify({ at: "agent", step, finish, input: usage.inputTokens, output: usage.outputTokens }));
        send({ t: "end", append, token: sign([...history, ...append], step), finish, left, tokens: { input: usage.inputTokens ?? 0, output: usage.outputTokens ?? 0 } });
      } catch (e) {
        if (!req.signal.aborted) {
          const status = (e as { statusCode?: number }).statusCode;
          console.error(JSON.stringify({ at: "agent", step, status, message: e instanceof Error ? e.message.slice(0, 300) : "unknown" }));
          send({ t: "error", code: status === 402 || status === 429 ? "budget" : "model" });
        }
      }
      try { controller.close(); } catch { /* 방문자가 먼저 연결을 끊은 경우 */ }
    },
  });
  return new Response(body, { headers });
}
