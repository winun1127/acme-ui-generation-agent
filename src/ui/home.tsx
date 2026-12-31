"use client";
import { MonitorIcon, PlayIcon, SmartphoneIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { PromptInput, PromptInputActionAddAttachments, PromptInputActionMenu, PromptInputActionMenuContent, PromptInputActionMenuTrigger, PromptInputBody, PromptInputButton, PromptInputFooter, PromptInputSubmit, PromptInputTextarea, PromptInputTools, type PromptInputMessage } from "@/components/ai-elements/prompt-input";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import registry from "~/generated/registry.json";
import { limits } from "~/lib/agent/protocol";
import { shrink } from "~/lib/image";
import { ENTRY, type Files } from "~/lib/project";
import { recordings, suggestions, templates } from "~/lib/samples";
import { useDemo } from "./agent";
import { Attached } from "./chat";
import { useSettings } from "./settings";

function Shots({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-semibold">{title}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{note}</p>
      <div className="grid gap-3 sm:grid-cols-3">{children}</div>
    </section>
  );
}

function Shot({ id, title, phone, play, onClick }: { id: string; title: string; phone?: boolean; play?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="overflow-hidden rounded-lg border bg-card text-left shadow-xs transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50">
      <span className="relative block aspect-[16/10] overflow-hidden border-b bg-muted">
        <Image src={`/shots/${id}.png`} alt="" fill sizes="(min-width: 640px) 220px, 100vw" className={phone ? "object-contain object-top pt-2" : "object-cover object-top"} />
        {play && <span className="absolute bottom-2 left-2 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><PlayIcon className="size-3 fill-current" /></span>}
      </span>
      <span className="block px-3 py-2 text-sm font-medium">{title}</span>
    </button>
  );
}

/** 첫 화면. 고를 것 없이 바로 말을 걸고, 보내면 대화가 시작됩니다. */
export function Home() {
  const { lang, t } = useSettings();
  const agent = useDemo();
  const router = useRouter();
  const [text, setText] = useState("");
  const [phone, setPhone] = useState(false);
  const [bad, setBad] = useState(false);
  const { live, left } = agent.status;

  const submit = async (m: PromptInputMessage) => {
    setBad(false);
    let image;
    try { image = m.files[0] && (await shrink(await (await fetch(m.files[0].url)).blob())); } catch { setBad(true); return; }
    const request = m.text.trim();
    const id = agent.open({}, undefined, phone);
    agent.send(phone && !/휴대폰|모바일|핸드폰|phone|mobile/i.test(request) ? `${request}\n${t("phoneAsk")}` : request, image);
    router.push(`/chat/${id}`);
  };
  const begin = (x: (typeof templates)[number]) => router.push(`/chat/${agent.open({ [ENTRY]: (registry.templates as Files)[x.id] }, x.title[lang], x.phone)}`);

  return (
    <div className="mx-auto my-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-10">
      <div>
        <h1 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{t("emptyTitle")}</h1>
        <p className="mt-2 mb-6 text-center text-sm text-balance text-muted-foreground">{t("homeNote")}</p>
        <PromptInput accept="image/*" maxFiles={1} globalDrop onError={(e) => setBad(e.code === "accept")} onSubmit={submit}>
          <Attached />
          <PromptInputBody>
            <PromptInputTextarea id="prompt" aria-label={t("request")} maxLength={limits.promptChars} value={text} placeholder={t("placeholder")} onChange={(e) => setText(e.target.value)} />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger aria-label={t("actions")} />
                <PromptInputActionMenuContent><PromptInputActionAddAttachments label={t("attach")} /></PromptInputActionMenuContent>
              </PromptInputActionMenu>
              <PromptInputButton size="sm" aria-label={t(phone ? "forPhone" : "forDesktop")} onClick={() => setPhone(!phone)}>{phone ? <SmartphoneIcon /> : <MonitorIcon />}{t(phone ? "phone" : "desktop")}</PromptInputButton>
              {live && left !== null && <span className="text-xs text-muted-foreground">{t("left", { n: left })}</span>}
            </PromptInputTools>
            <PromptInputSubmit disabled={!text.trim() || !live} aria-label={t("send")} />
          </PromptInputFooter>
        </PromptInput>
        {bad && <p role="alert" className="pt-2 text-sm text-destructive">{t("e_image")}</p>}
        <p className="py-2 text-center text-xs text-muted-foreground">{t(live ? "privacy" : "e_off")}</p>
        <Suggestions className="w-auto flex-wrap justify-center pt-2 whitespace-normal">{suggestions.fresh.map((x) => <Suggestion key={x.en} suggestion={x[lang]} onClick={(v) => { setText(v); document.getElementById("prompt")?.focus(); }} />)}</Suggestions>
      </div>

      <Shots id="templates" title={t("templates")} note={t("templatesNote")}>
        {templates.map((x) => <Shot key={x.id} id={x.id} title={x.title[lang]} phone={x.phone} onClick={() => begin(x)} />)}
      </Shots>
      <Shots id="runs" title={t("runs")} note={t("runsNote")}>
        {recordings.map((r) => <Shot key={r.id} id={r.id} title={r.title[lang]} phone={r.phone} play onClick={() => void agent.watch(r.id)} />)}
      </Shots>
    </div>
  );
}
