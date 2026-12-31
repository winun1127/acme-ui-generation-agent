"use client";
import { AlertCircleIcon, CheckCircleIcon, CheckIcon, ChevronDownIcon, CircleAlertIcon, CopyIcon, FileCode2Icon, InfoIcon, LayoutTemplateIcon, Loader2Icon, MessageSquareIcon, PackageIcon, RefreshCcwIcon, WrenchIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "cn";
import { Attachment, AttachmentPreview, AttachmentRemove, Attachments } from "@/components/ai-elements/attachments";
import { Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageAction, MessageActions, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputActionAddAttachments, PromptInputActionMenu, PromptInputActionMenuContent, PromptInputActionMenuTrigger, PromptInputBody, PromptInputFooter, PromptInputHeader, PromptInputSubmit, PromptInputTextarea, PromptInputTools, usePromptInputAttachments, type PromptInputMessage } from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Task, TaskContent, TaskItem, TaskItemFile, TaskTrigger } from "@/components/ai-elements/task";
import { Button } from "@/components/ui/button";
import { limits } from "~/lib/agent/protocol";
import type { Key } from "~/lib/i18n";
import { fromUrl, shrink } from "~/lib/image";
import { suggestions, templates } from "~/lib/samples";
import { partial, type Item } from "~/lib/use-agent";
import { useDemo } from "./agent";
import { useSettings } from "./settings";

const verbs: Record<string, Key> = { get_component_docs: "docs", list_files: "list", read_file: "read", write_file: "write", edit_file: "edit", check_preview: "check" };
type Step = Extract<Item, { kind: "tool" }> & { times?: number };

function Tool({ item }: { item: Step }) {
  const { t } = useSettings();
  const target = item.target || partial(item.args, "path").replace(/^\/?src\//, "");
  const check = item.name === "check_preview" && item.state === "ok";
  const problem = item.state === "fail" || (check && !!item.issues);
  const docs = item.name === "get_component_docs";
  const Chip = docs ? PackageIcon : FileCode2Icon;
  return (
    <TaskItem className="flex flex-wrap items-center gap-1.5 text-xs">
      {item.state === "run" ? <Loader2Icon className="size-3.5 shrink-0 animate-spin" /> : problem ? <CircleAlertIcon className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" /> : <CheckCircleIcon className="size-3.5 shrink-0 text-green-600 dark:text-green-500" />}
      <span>{t(verbs[item.name] ?? "check")}</span>
      {target && (docs ? target.split(", ") : [target]).map((x) => <TaskItemFile key={x}><Chip className="size-3" />{x.split("/").pop()}</TaskItemFile>)}
      {item.times && <span>{t("times", { n: item.times })}</span>}
      {check && <span className={cn("font-medium", problem ? "text-amber-700 dark:text-amber-400" : "text-green-700 dark:text-green-500")}>{problem ? t("issues", { n: item.issues! }) : t("clean")}</span>}
      {item.state === "fail" && <span className="text-amber-700 dark:text-amber-400">{t("failed")}</span>}
    </TaskItem>
  );
}

/* 일하는 동안에는 펼쳐 두고, 끝나면 접습니다. */
function Tasks({ steps, active }: { steps: Step[]; active: boolean }) {
  const { t } = useSettings();
  const [open, setOpen] = useState(active);
  useEffect(() => setOpen(active), [active]);
  const count = steps.reduce((n, s) => n + (s.times ?? 1), 0);
  return (
    <Task open={open} onOpenChange={setOpen}>
      <TaskTrigger title={t("working")}>
        <button type="button" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <WrenchIcon className="size-4" />
          {active ? <Shimmer as="span">{t("working")}</Shimmer> : <span>{t("tasks", { n: count })}</span>}
          <ChevronDownIcon className="size-4 transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </TaskTrigger>
      <TaskContent>{steps.map((s) => <Tool key={s.id} item={s} />)}</TaskContent>
    </Task>
  );
}

function Copy({ text }: { text: string }) {
  const { t } = useSettings();
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const id = setTimeout(() => setDone(false), 2000); return () => clearTimeout(id); }, [done]);
  return <MessageAction label={done ? t("copied") : t("copy")} className="text-muted-foreground" onClick={() => navigator.clipboard.writeText(text).then(() => setDone(true), () => {})}>{done ? <CheckIcon /> : <CopyIcon />}</MessageAction>;
}

/* 이어지는 도구 사용은 한 묶음으로 보여 줍니다. */
function group(items: Item[]) {
  const out: (Exclude<Item, { kind: "tool" }> | Step[])[] = [];
  for (const i of items) {
    const last = out.at(-1);
    if (i.kind !== "tool") { out.push(i); continue; }
    if (!Array.isArray(last)) { out.push([i]); continue; }
    const prev = last.at(-1)!;
    if (i.state === "ok" && prev.state === "ok" && i.name !== "check_preview" && prev.name === i.name && prev.target === i.target) last[last.length - 1] = { ...i, times: (prev.times ?? 1) + 1 };
    else last.push(i);
  }
  return out;
}

export function Attached() {
  const { t } = useSettings();
  const { files, remove } = usePromptInputAttachments();
  if (!files.length) return null;
  return (
    <PromptInputHeader>
      <Attachments variant="grid" className="ml-0">
        {files.map((f) => <Attachment key={f.id} data={f} onRemove={() => remove(f.id)} className="size-16"><AttachmentPreview /><AttachmentRemove label={t("removeImage")} className="opacity-100" /></Attachment>)}
      </Attachments>
    </PromptInputHeader>
  );
}

export function Chat({ onSend }: { onSend: () => void }) {
  const { lang, t } = useSettings();
  const { state, id, status, send, stop, skip } = useDemo();
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  useEffect(() => { setText(""); setBad(false); }, [id]);

  /* 실행 기록에서 이어 가면 새 대화가 되므로 주소도 맞춰 바꿉니다. */
  const go = (request: string, image?: { mediaType: string; data: string }) => {
    window.history.replaceState(null, "", `/chat/${send(request, image)}`);
    setText("");
    onSend();
  };
  const submit = async (m: PromptInputMessage) => {
    setBad(false);
    let image;
    try { image = m.files[0] && (await shrink(await (await fetch(m.files[0].url)).blob())); } catch { setBad(true); return; }
    go(m.text.trim(), image);
  };
  const again = () => {
    const last = state.items.findLast((i) => i.kind === "user");
    if (last?.kind === "user") go(last.text, last.image ? fromUrl(last.image) : undefined);
  };

  const groups = group(state.items);
  const first = state.items[0];
  const asked = state.items.some((i) => i.kind === "user");
  const opened = first?.kind === "opened" ? templates.find((x) => x.title.ko === first.title || x.title.en === first.title)?.id : undefined;
  const ideas = asked || state.replay !== "off" ? [] : opened ? suggestions.edit[opened] : suggestions.fresh;
  const ready = !!text.trim() && status.live;

  return (
    <div className="flex h-full min-h-0 flex-col px-3 sm:px-5">
      <Conversation className="min-h-0" aria-label={t("chat")}>
        <ConversationContent className={cn("gap-4 px-1 py-5", !groups.length && "h-full")}>
          {!groups.length && state.replay === "off" && <ConversationEmptyState icon={<MessageSquareIcon className="size-12" />} title={t("emptyTitle")} description={t("emptyNote")} />}
          {groups.map((g, n) => {
            const latest = n === groups.length - 1;
            if (Array.isArray(g)) return <Tasks key={n} steps={g} active={state.running && latest} />;
            if (g.kind === "user") return (
              <div key={n} className="group/user flex flex-col gap-1">
                <Message from="user">
                  <MessageContent>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {g.image && <img src={g.image} alt={t("attached")} className="max-h-44 self-start rounded-md" />}
                    <p className="whitespace-pre-wrap">{g.text}</p>
                  </MessageContent>
                </Message>
                <MessageActions className="justify-end"><Copy text={g.text} /></MessageActions>
              </div>
            );
            if (g.kind === "text") return (
              <Message key={n} from="assistant">
                <MessageContent><MessageResponse>{g.text}</MessageResponse></MessageContent>
                {!(state.running && latest) && <MessageActions className="-ml-2"><Copy text={g.text} /></MessageActions>}
              </Message>
            );
            if (g.kind === "opened") return <Message key={n} from="assistant"><MessageContent className="flex-row items-start"><LayoutTemplateIcon className="mt-0.5 size-4 shrink-0" /><p>{t("fromTemplate", { n: g.title })}</p></MessageContent></Message>;
            const stopped = g.kind === "stopped";
            const retry = latest && status.live && (stopped || ["busy", "model", "bad"].includes(g.code));
            return (
              <div key={n} role={stopped ? "status" : "alert"} className={cn("flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm", stopped ? "bg-muted/50 text-muted-foreground" : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300")}>
                {stopped ? <InfoIcon className="mt-0.5 size-4 shrink-0" /> : <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />}
                <p className="flex-1">{t(g.kind === "stopped" ? "stopped" : `e_${g.code}`)}</p>
                {retry && <Button size="xs" variant="outline" className="text-foreground" onClick={again}><RefreshCcwIcon />{t("retry")}</Button>}
              </div>
            );
          })}
          {state.running && state.thinking && <div className="text-sm"><Shimmer>{state.wait ? t("busyWait", { n: state.wait }) : t("thinking")}</Shimmer></div>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {state.replay === "playing" ? (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border bg-muted/50 px-3 py-2.5">
          <p className="text-sm text-muted-foreground">{t("replaying")}</p>
          <Button size="sm" onClick={skip}>{t("skip")}</Button>
        </div>
      ) : (
        <>
          {!!ideas.length && <Suggestions className="w-auto flex-wrap whitespace-normal pb-2">{ideas.map((x) => <Suggestion key={x.en} suggestion={x[lang]} onClick={(v) => { setText(v); document.getElementById("prompt")?.focus(); }} />)}</Suggestions>}
          {state.replay === "done" && !state.running && <p className="pb-2 text-sm text-muted-foreground">{t("replayed")}</p>}
          <PromptInput accept="image/*" maxFiles={1} globalDrop onError={(e) => setBad(e.code === "accept")} onSubmit={submit}>
            <Attached />
            <PromptInputBody>
              <PromptInputTextarea id="prompt" aria-label={t("request")} maxLength={limits.promptChars} value={text} placeholder={t(asked || opened ? "followup" : "placeholder")} onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && state.running) e.preventDefault(); }} />
            </PromptInputBody>
            <PromptInputFooter>
              <PromptInputTools>
                <PromptInputActionMenu>
                  <PromptInputActionMenuTrigger aria-label={t("actions")} />
                  <PromptInputActionMenuContent><PromptInputActionAddAttachments label={t("attach")} /></PromptInputActionMenuContent>
                </PromptInputActionMenu>
                {status.live && status.left !== null && <span className="text-xs text-muted-foreground">{t("left", { n: status.left })}</span>}
              </PromptInputTools>
              <PromptInputSubmit status={state.running ? "streaming" : "ready"} onStop={stop} disabled={!state.running && !ready} aria-label={state.running ? t("stop") : t("send")} />
            </PromptInputFooter>
          </PromptInput>
          {bad && <p role="alert" className="pt-2 text-sm text-destructive">{t("e_image")}</p>}
          <p className="py-2 text-center text-xs text-muted-foreground">{status.live ? t("privacy") : t("e_off")}</p>
        </>
      )}
    </div>
  );
}
