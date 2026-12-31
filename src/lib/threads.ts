/* 대화는 방문자의 브라우저에만 저장합니다. 목록과 본문을 따로 둬 목록을 가볍게 읽습니다. */
import type { ModelMessage } from "ai";
import type { State } from "./use-agent";

export type Convo = { history: ModelMessage[]; token: string | null };
export type Thread = { id: string; title: string; at: number };
type Saved = { state: State; convo: Convo; phone: boolean };

const KEY = "acme-ui-agent:v2";
const MAX = 20;
const read = <X,>(key: string): X | null => { try { return JSON.parse(localStorage.getItem(key) ?? "null") as X; } catch { return null; } };

export const listThreads = () => read<Thread[]>(KEY) ?? [];
export const loadThread = (id: string) => read<Saved>(`${KEY}:${id}`);

export function removeThread(id: string) {
  const left = listThreads().filter((t) => t.id !== id);
  localStorage.removeItem(`${KEY}:${id}`);
  localStorage.setItem(KEY, JSON.stringify(left));
  return left;
}

export function renameThread(id: string, title: string) {
  const all = listThreads().map((t) => (t.id === id ? { ...t, title } : t));
  localStorage.setItem(KEY, JSON.stringify(all));
  return all;
}

/** 자리가 모자라면 가장 오래된 대화부터 지우고 다시 저장합니다. */
export function saveThread(id: string, title: string, saved: Saved) {
  const old = listThreads();
  const kept = old.find((t) => t.id === id);
  let rest = old.filter((t) => t.id !== id);
  const me = { id, title: kept?.title ?? title, at: Date.now() };
  for (const t of rest.slice(MAX - 1)) localStorage.removeItem(`${KEY}:${t.id}`);
  rest = rest.slice(0, MAX - 1);
  for (;;) {
    try {
      localStorage.setItem(`${KEY}:${id}`, JSON.stringify(saved));
      localStorage.setItem(KEY, JSON.stringify([me, ...rest]));
      return [me, ...rest];
    } catch {
      const last = rest.pop();
      if (!last) return old;
      localStorage.removeItem(`${KEY}:${last.id}`);
    }
  }
}
