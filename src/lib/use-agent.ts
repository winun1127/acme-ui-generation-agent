"use client";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AgentEvent, AgentRequest, ErrorCode } from "./agent/protocol";
import type { Lang } from "./i18n";
import { ENTRY, type Files } from "./project";
import { runTool } from "./run-tool";
import { listThreads, loadThread, removeThread, renameThread, saveThread, type Convo, type Thread } from "./threads";

export type Item =
  | { kind: "user"; text: string; image?: string }
  | { kind: "text"; text: string }
  | { kind: "tool"; id: string; name: string; state: "run" | "ok" | "fail"; target: string; issues?: number; args: string }
  | { kind: "opened"; title: string }
  | { kind: "stopped" }
  | { kind: "error"; code: ErrorCode };

export type State = { items: Item[]; files: Files; running: boolean; thinking: boolean; wait?: number; replay: "off" | "playing" | "done" };
/** 화면은 이 동작들만으로 바뀝니다. 그래서 순서대로 저장하면 실행 기록이 되고, 다시 넣으면 재생됩니다. */
export type Action =
  | { a: "reset"; files?: Files; title?: string }
  | { a: "user"; text: string; image?: string }
  | { a: "think" }
  | { a: "wait"; s: number }
  | { a: "text"; d: string }
  | { a: "tool"; id: string; name: string }
  | { a: "args"; id: string; d: string }
  | { a: "target"; id: string; target: string }
  | { a: "result"; id: string; failed?: boolean; issues?: number; write?: { path: string; content: string } }
  | { a: "replay"; replay: State["replay"] }
  | { a: "finish"; error?: ErrorCode; stopped?: boolean };

const blank: State = { items: [], files: {}, running: false, thinking: false, replay: "off" };

export function reduce(s: State, x: Action): State {
  const patch = (id: string, f: (t: Extract<Item, { kind: "tool" }>) => Partial<Extract<Item, { kind: "tool" }>>) =>
    s.items.map((i) => (i.kind === "tool" && i.id === id ? { ...i, ...f(i) } : i));
  switch (x.a) {
    case "reset": return { ...blank, files: x.files ?? {}, items: x.title ? [{ kind: "opened", title: x.title }] : [] };
    case "user": return { ...s, running: true, thinking: true, items: [...s.items, { kind: "user", text: x.text, image: x.image }] };
    case "think": return { ...s, thinking: true, wait: undefined };
    case "wait": return { ...s, thinking: true, wait: x.s };
    case "text": {
      const last = s.items.at(-1);
      const items = last?.kind === "text" ? [...s.items.slice(0, -1), { ...last, text: last.text + x.d }] : x.d.trim() ? [...s.items, { kind: "text" as const, text: x.d.trimStart() }] : s.items;
      return { ...s, thinking: false, wait: undefined, items };
    }
    /* 도구를 쓰기 직전의 혼잣말은 지우고 마지막 답만 남깁니다. */
    case "tool": return { ...s, thinking: false, wait: undefined, items: [...(s.items.at(-1)?.kind === "text" && s.running ? s.items.slice(0, -1) : s.items), { kind: "tool", id: x.id, name: x.name, state: "run", target: "", args: "" }] };
    case "args": return { ...s, items: patch(x.id, (t) => ({ args: t.args + x.d })) };
    case "target": return { ...s, items: patch(x.id, () => ({ target: x.target })) };
    case "result": return { ...s, thinking: true, files: x.write ? { ...s.files, [x.write.path]: x.write.content } : s.files, items: patch(x.id, () => ({ state: x.failed ? "fail" : "ok", issues: x.issues, args: "" })) };
    case "replay": return { ...s, replay: x.replay };
    case "finish": {
      const items: Item[] = s.items.map((i) => (i.kind === "tool" && i.state === "run" ? { ...i, state: "fail", args: "" } : i));
      if (x.error) items.push({ kind: "error", code: x.error });
      if (x.stopped) items.push({ kind: "stopped" });
      return { ...s, running: false, thinking: false, wait: undefined, items };
    }
  }
}

/** 아직 끝나지 않은 JSON에서 문자열 값 하나를 꺼냅니다. 코드가 써지는 모습을 보여 주는 데 씁니다. */
export function partial(json: string, key: string): string {
  const m = json.match(new RegExp(`"${key}"\\s*:\\s*"`));
  if (!m) return "";
  const from = m.index! + m[0].length;
  let end = from;
  while (end < json.length && json[end] !== '"') end += json[end] === "\\" ? 2 : 1;
  let body = json.slice(from, Math.min(end, json.length)).replace(/\\(u[0-9a-fA-F]{0,3})?$/, "");
  if (/(^|[^\\])(\\\\)*\\$/.test(body)) body = body.slice(0, -1);
  try { return JSON.parse(`"${body}"`); } catch { return ""; }
}

const describe = (name: string, input: unknown) => {
  const i = (input ?? {}) as { names?: string[]; path?: string };
  return Array.isArray(i.names) ? i.names.join(", ") : typeof i.path === "string" ? i.path.replace(/^\/?src\//, "") : "";
};

export type Recording = { id: string; prompt: string; at: string; trace: [number, Action][] };
/** 실행 기록의 주소는 /chat/run-<기록 이름>입니다. 이어서 요청하기 전에는 대화 목록에 넣지 않습니다. */
export const runPrefix = "run-";
const none: Convo = { history: [], token: null };
type Picture = { mediaType: string; data: string };

export function useAgent(lang: Lang, onLeft: (n: number) => void) {
  const [state, setState] = useState<State>(blank);
  const [id, setId] = useState("");
  const [phone, setPhone] = useState(false);
  const [threads, setThreads] = useState<Thread[]>([]);
  const now = useRef({ state: blank, id: "", phone: false, convo: none });
  const run = useRef<{ dead: boolean; abort: AbortController } | null>(null);
  const trace = useRef<[number, Action][]>([]);
  const player = useRef<{ skip: () => void; cancel: () => void } | null>(null);

  const act = useCallback((x: Action) => {
    trace.current.push([Math.round(performance.now()), x]);
    now.current.state = reduce(now.current.state, x);
    setState(now.current.state);
  }, []);

  const save = useCallback(() => {
    const { state: s, id: to, phone: narrow, convo } = now.current;
    if (!to || to.startsWith(runPrefix) || !s.items.length) return;
    const first = s.items.find((i) => i.kind === "opened" || i.kind === "user")!;
    setThreads(saveThread(to, (first.kind === "opened" ? first.title : first.kind === "user" ? first.text : "").slice(0, 60), { state: s, convo, phone: narrow }));
  }, []);

  useEffect(() => {
    setThreads(listThreads());
    (window as unknown as { __trace: unknown }).__trace = trace.current;
    return () => { run.current?.abort.abort(); player.current?.cancel(); };
  }, []);

  /* 다른 대화로 옮기면 진행 중이던 실행은 멈춘 상태로 저장합니다. */
  const move = useCallback((next: string, s: State, narrow: boolean, convo: Convo = none) => {
    player.current?.cancel();
    if (run.current) {
      run.current.dead = true;
      run.current.abort.abort();
      run.current = null;
      now.current.state = reduce(now.current.state, { a: "finish", stopped: true });
      now.current.convo = none;
      save();
    }
    now.current = { state: s, id: next, phone: narrow, convo };
    setId(next);
    setPhone(narrow);
    setState(s);
  }, [save]);

  const open = useCallback((next: Files, title?: string, narrow = false) => {
    const fresh = nanoid(10);
    move(fresh, reduce(blank, { a: "reset", files: next, title }), narrow);
    save();
    return fresh;
  }, [move, save]);

  /** 주소로 들어온 대화를 엽니다. 저장된 것이 없으면 빈 대화로 시작합니다. */
  const enter = useCallback((want: string) => {
    if (want === now.current.id) return;
    const saved = loadThread(want);
    move(want, saved?.state ?? blank, saved?.phone ?? false, saved?.convo);
  }, [move]);

  const start = useCallback(async (text: string, image?: Picture) => {
    if (run.current) return;
    if (now.current.id.startsWith(runPrefix)) { now.current.id = nanoid(10); setId(now.current.id); }
    if (!now.current.state.items.length && /휴대폰|모바일|핸드폰|phone|mobile/i.test(text)) { now.current.phone = true; setPhone(true); }
    const me = { dead: false, abort: new AbortController() };
    run.current = me;
    const { signal } = me.abort;
    trace.current.length = 0;
    const before = now.current.convo;
    act({ a: "user", text, image: image && `data:${image.mediaType};base64,${image.data}` });
    let turn: Pick<AgentRequest, "user" | "results"> = { user: { text, image, files: before.history.length ? [] : Object.keys(now.current.state.files) } };
    const finish = (error?: ErrorCode, stopped?: boolean) => {
      if (me.dead) return;
      run.current = null;
      act({ a: "finish", error, stopped });
      save();
    };
    /* 도중에 끊기면 대화는 비우고 만들어진 파일은 남깁니다. 다음 요청 때 파일 목록을 다시 알려 줍니다. */
    const bail = (error?: ErrorCode) => {
      if (me.dead) return;
      now.current.convo = none;
      finish(error, !error);
    };
    try {
      for (;;) {
        const res = await fetch("/api/agent", { method: "POST", headers: { "content-type": "application/json" }, signal, body: JSON.stringify({ ...now.current.convo, lang, ...turn } satisfies AgentRequest) });
        if (!res.ok || !res.body) {
          const code = ((await res.json().catch(() => null)) as { code?: ErrorCode } | null)?.code ?? "model";
          if (code === "visitor") onLeft(0);
          if (turn.user && (code === "visitor" || code === "budget" || code === "off")) return finish(code);
          return bail(code);
        }
        const calls: { id: string; name: string; input: unknown }[] = [];
        let end: Extract<AgentEvent, { t: "end" }> | null = null;
        let error: ErrorCode | null = null;
        let held: { id: string; d: string } | null = null;
        let heldAt = 0;
        const flush = () => { if (held) act({ a: "args", ...held }); held = null; };
        const on = (e: AgentEvent) => {
          if (me.dead) return;
          if (e.t === "args") {
            if (held && held.id !== e.id) flush();
            held = { id: e.id, d: (held?.d ?? "") + e.d };
            if (performance.now() - heldAt > 90) { flush(); heldAt = performance.now(); }
            return;
          }
          flush();
          if (e.t === "think") act({ a: "think" });
          if (e.t === "wait") act({ a: "wait", s: e.s });
          if (e.t === "text") act({ a: "text", d: e.d });
          if (e.t === "tool") act({ a: "tool", id: e.id, name: e.name });
          if (e.t === "call") { calls.push(e); act({ a: "target", id: e.id, target: describe(e.name, e.input) }); }
          if (e.t === "end") end = e;
          if (e.t === "error") error = e.code;
        };
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          buf += value ?? "";
          const lines = buf.split("\n");
          buf = lines.pop()!;
          for (const l of lines) if (l) on(JSON.parse(l) as AgentEvent);
          if (done) break;
        }
        if (me.dead) return;
        if (error || !end) return bail(error ?? "model");
        const { append, token, left } = end as Extract<AgentEvent, { t: "end" }>;
        now.current.convo = { history: [...now.current.convo.history, ...append], token };
        if (left !== null) onLeft(left);
        if (!calls.length) return finish();
        const results: NonNullable<AgentRequest["results"]> = [];
        for (const c of calls) {
          const r = await runTool(c.name, c.input, now.current.state.files);
          if (signal.aborted) return bail();
          act({ a: "result", id: c.id, failed: r.failed, issues: r.issues, write: r.write });
          results.push({ id: c.id, name: c.name, output: r.output, failed: r.failed });
        }
        /* 파일을 바꿨다면 묻지 않아도 미리보기를 검사해 함께 돌려줍니다. 모델을 한 번 덜 부릅니다. */
        const wrote = results.findLast((r) => !r.failed && (r.name === "write_file" || r.name === "edit_file"));
        if (wrote && now.current.state.files[ENTRY] && !calls.some((c) => c.name === "check_preview")) {
          const id = `check-${wrote.id}`;
          act({ a: "tool", id, name: "check_preview" });
          const r = await runTool("check_preview", {}, now.current.state.files);
          if (signal.aborted) return bail();
          act({ a: "result", id, failed: r.failed, issues: r.issues });
          wrote.output += `\n\nPreview check:\n${r.output}`;
        }
        turn = { results };
      }
    } catch {
      bail(signal.aborted ? undefined : "model");
    }
  }, [act, lang, onLeft, save]);

  /** 요청이 들어간 대화의 id를 돌려줍니다. 실행 기록에서 이어 가면 새 대화가 됩니다. */
  const send = useCallback((text: string, image?: Picture) => { void start(text, image); return now.current.id; }, [start]);

  const play = useCallback((rec: Recording, narrow = false) => {
    const at = runPrefix + rec.id;
    move(at, { ...blank, replay: "playing" }, narrow);
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const done = () => { player.current = null; act({ a: "replay", replay: "done" }); };
    const next = () => {
      const [t, x] = rec.trace[i++];
      act(x);
      if (i >= rec.trace.length) return done();
      /* 긴 기다림은 줄이고 나머지는 두 배 빠르게 재생합니다. */
      timer = setTimeout(next, Math.min(900, (rec.trace[i][0] - t) / 2));
    };
    player.current = {
      cancel: () => { clearTimeout(timer); player.current = null; },
      skip: () => { clearTimeout(timer); while (i < rec.trace.length) act(rec.trace[i++][1]); done(); },
    };
    next();
    return at;
  }, [act, move]);

  const remove = useCallback((which: string) => {
    if (which === now.current.id) move("", blank, false);
    setThreads(removeThread(which));
  }, [move]);
  const rename = useCallback((which: string, title: string) => setThreads(renameThread(which, title)), []);

  return { state, id, phone, threads, send, open, enter, play, remove, rename, stop: () => run.current?.abort.abort(), skip: () => player.current?.skip() };
}
