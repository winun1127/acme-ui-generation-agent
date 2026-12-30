"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Button, Icon, Segmented } from "@/components/acme";
import { cx } from "@/lib/cx";
import registry from "~/generated/registry.json";
import { recordings, templates } from "~/lib/samples";
import { ENTRY } from "~/lib/project";
import { useAgent, type Recording } from "~/lib/use-agent";
import { Chat } from "./chat";
import { Composer } from "./composer";
import { Header, links, useSettings } from "./settings";
import { Stage } from "./stage";

function Card({ title, note, shot, phone, play, onClick }: { title: string; note: string; shot: string; phone?: boolean; play?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="group flex min-w-0 flex-col overflow-hidden rounded-panel border border-line bg-surface text-left transition-colors hover:border-ink">
      <span className={cx("relative block aspect-[16/10] w-full overflow-hidden border-b border-line bg-sunken", phone && "px-[30%] pt-4")}>
        <span className="relative block size-full overflow-hidden"><Image src={shot} alt="" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover object-top" /></span>
        {play && <span className="absolute bottom-3 left-3 inline-flex h-8 items-center gap-1.5 rounded-edge bg-brand px-3 text-label font-semibold text-on-brand"><Icon name="play" size={12} fill="currentColor" />{play}</span>}
      </span>
      <span className="flex flex-col gap-0.5 px-4 py-3">
        <b className="text-body">{title}</b>
        <span className="text-label text-ink-soft">{note}</span>
      </span>
    </button>
  );
}

export function Workbench() {
  const { lang, t } = useSettings();
  const [status, setStatus] = useState<{ live: boolean; left: number | null }>({ live: true, left: null });
  const [phone, setPhone] = useState(false);
  const [side, setSide] = useState<"chat" | "screen">("chat");
  const onLeft = useCallback((left: number) => setStatus((s) => ({ ...s, left })), []);
  const agent = useAgent(lang, onLeft);
  const { state } = agent;
  useEffect(() => { fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => setStatus({ live: false, left: null })); }, []);
  /* 휴대폰에서는 첫 화면이 완성되면 결과로 넘겨 줍니다. */
  const finished = !state.running && state.replay !== "playing" && agent.hasScreen;
  useEffect(() => { if (finished) setSide("screen"); }, [finished]);

  const begin = (id: string) => {
    const x = templates.find((s) => s.id === id)!;
    setPhone(!!x.phone);
    agent.open({ [ENTRY]: (registry.templates as Record<string, string>)[id] }, x.title[lang]);
  };
  const watch = async (id: string) => {
    const x = recordings.find((s) => s.id === id)!;
    const rec = (await (await fetch(`/recordings/${id}.json`)).json()) as Recording;
    setPhone(!!x.phone);
    setSide("chat");
    agent.play(rec);
  };
  const send: typeof agent.send = (text, image) => {
    if (!state.items.length) setPhone(/휴대폰|모바일|핸드폰|phone|mobile/i.test(text));
    return agent.send(text, image);
  };

  if (!agent.restored) return <div className="flex h-dvh flex-col"><Header /></div>;
  if (!state.items.length) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-14 px-4 pt-10 pb-12 sm:px-6 lg:pt-16">
          <section className="grid gap-8 lg:grid-cols-[5fr_6fr] lg:gap-14">
            <div className="flex flex-col gap-4">
              <h1 className="text-[clamp(1.875rem,4vw,3rem)] leading-[1.22] font-extrabold tracking-[-0.035em] text-balance">{t("headline")}</h1>
              <p className="max-w-md text-title text-ink-soft">{t("lead")}</p>
            </div>
            <div className="lg:pt-1.5"><Composer big busy={false} left={status.left} live={status.live} onSend={send} onStop={agent.stop} /></div>
          </section>
          {recordings.length > 0 && (
            <section aria-labelledby="runs">
              <h2 id="runs" className="text-heading font-bold">{t("runs")}</h2>
              <p className="mb-4 text-body text-ink-soft">{t("runsNote")}</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recordings.map((r) => <Card key={r.id} title={r.title[lang]} note={r.prompt[lang]} shot={`/shots/${r.id}.png`} phone={r.phone} play={lang === "ko" ? "과정 보기" : "Watch"} onClick={() => void watch(r.id)} />)}
              </div>
            </section>
          )}
          <section aria-labelledby="templates">
            <h2 id="templates" className="text-heading font-bold">{t("templates")}</h2>
            <p className="mb-4 text-body text-ink-soft">{t("templatesNote")}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {templates.map((x) => <Card key={x.id} title={x.title[lang]} note={x.note[lang]} shot={`/shots/${x.id}.png`} phone={x.phone} onClick={() => begin(x.id)} />)}
            </div>
          </section>
        </main>
        <footer className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line px-4 py-5 text-label text-ink-faint sm:px-6">
          <span>{t("about")}</span>
          <a href={links.portfolio} className="font-semibold text-ink-soft underline underline-offset-4">{t("portfolio")}</a>
        </footer>
      </div>
    );
  }

  const toggle = <span className="lg:hidden"><Segmented size="sm" label={t("view")} value={side} onChange={setSide} options={[{ value: "chat", label: t("chat") }, { value: "screen", label: t("screen") }]} /></span>;
  return (
    <div className="flex h-dvh flex-col">
      <Header />
      <main className="flex min-h-0 flex-1">
        <section aria-label={t("chat")} className={cx("w-full min-w-0 flex-col border-r border-line bg-canvas lg:flex lg:w-96 lg:shrink-0", side === "chat" ? "flex" : "hidden")}>
          <div className="flex min-h-14 items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2">
            {toggle}
            <Button size="sm" tone="quiet" icon="plus" onClick={() => { setSide("chat"); agent.open({}); }}>{t("fresh")}</Button>
          </div>
          <Chat state={state} />
          <div className="border-t border-line bg-surface p-3">
            {state.replay === "playing" ? (
              <div className="flex items-center justify-between gap-3"><p className="text-label text-ink-soft">{t("replaying")}</p><Button size="sm" tone="solid" onClick={agent.skip}>{t("skip")}</Button></div>
            ) : (
              <>
                {state.replay === "done" && <p className="mb-2 text-label text-ink-soft">{t("replayed")}</p>}
                <Composer busy={state.running} left={status.left} live={status.live} onSend={send} onStop={agent.stop} />
              </>
            )}
          </div>
        </section>
        <div className={cx("min-w-0 flex-1 lg:flex", side === "screen" ? "flex" : "hidden")}><Stage state={state} phone={phone} narrow={toggle} /></div>
      </main>
    </div>
  );
}
