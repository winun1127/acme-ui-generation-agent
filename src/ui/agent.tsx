"use client";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { recordings } from "~/lib/samples";
import { runPrefix, useAgent, type Recording } from "~/lib/use-agent";
import { useSettings } from "./settings";

type Status = { live: boolean; left: number | null };
type Ctx = ReturnType<typeof useAgent> & { status: Status; watch: (id: string) => Promise<void> };
const Context = createContext<Ctx | null>(null);
export const useDemo = () => useContext(Context)!;

/** 화면을 옮겨 다녀도 만들던 작업이 이어지도록 모든 페이지 바깥에 둡니다. */
export function AgentProvider({ children }: { children: ReactNode }) {
  const { lang } = useSettings();
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ live: true, left: null });
  const onLeft = useCallback((left: number) => setStatus((s) => ({ ...s, left })), []);
  const agent = useAgent(lang, onLeft);
  useEffect(() => { fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => setStatus({ live: false, left: null })); }, []);

  const { play } = agent;
  const watch = useCallback(async (id: string) => {
    const x = recordings.find((r) => r.id === id);
    if (!x) return router.replace("/");
    const res = await fetch(`/recordings/${id}.json`);
    play((await res.json()) as Recording, x.phone);
    router.push(`/chat/${runPrefix}${id}`);
  }, [play, router]);
  return <Context value={{ ...agent, status, watch }}>{children}</Context>;
}
