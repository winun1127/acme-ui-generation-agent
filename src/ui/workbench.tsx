"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ENTRY } from "~/lib/project";
import { runPrefix } from "~/lib/use-agent";
import { useDemo } from "./agent";
import { Chat } from "./chat";
import { useSettings } from "./settings";
import { Stage } from "./stage";

/** 1024px보다 좁으면 채팅과 화면을 나란히 두지 않고 탭으로 오갑니다. */
function useWide() {
  const [wide, setWide] = useState<boolean | null>(null);
  useEffect(() => {
    const q = matchMedia("(min-width: 1024px)");
    const on = () => setWide(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return wide;
}

export function Workbench() {
  const { t } = useSettings();
  const { state, id: current, enter, watch } = useDemo();
  const id = usePathname().split("/")[2] ?? "";
  const wide = useWide();
  const [side, setSide] = useState<"chat" | "screen">("chat");
  useEffect(() => {
    if (!id || id === current) return;
    if (id.startsWith(runPrefix)) void watch(id.slice(runPrefix.length));
    else enter(id);
    // 주소가 바뀔 때만 대화를 옮깁니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  /* 휴대폰에서는 화면이 완성되면 결과로 넘겨 줍니다. */
  const finished = !state.running && state.replay !== "playing" && !!state.files[ENTRY];
  useEffect(() => { setSide(finished ? "screen" : "chat"); }, [finished, id]);

  if (wide === null || current !== id) return null;
  const chat = <Chat onSend={() => setSide("chat")} />;
  if (!wide) return (
    <div className="flex h-full min-h-0 flex-col">
      <Tabs value={side} onValueChange={(v) => setSide(v as typeof side)} className="border-b px-3 py-2"><TabsList className="w-full"><TabsTrigger value="chat">{t("chat")}</TabsTrigger><TabsTrigger value="screen">{t("screen")}</TabsTrigger></TabsList></Tabs>
      <div className="relative min-h-0 flex-1">
        <div className={side === "chat" ? "h-full" : "hidden"}>{chat}</div>
        <div className={side === "screen" ? "h-full" : "invisible absolute inset-0"}><Stage key={id} /></div>
      </div>
    </div>
  );
  return (
    <ResizablePanelGroup className="h-full">
      <ResizablePanel id="chat" defaultSize="38%" minSize="320px"><section aria-label={t("chat")} className="h-full">{chat}</section></ResizablePanel>
      <ResizableHandle withHandle aria-label={t("resize")} />
      <ResizablePanel id="screen" defaultSize="62%" minSize="360px"><Stage key={id} /></ResizablePanel>
    </ResizablePanelGroup>
  );
}
