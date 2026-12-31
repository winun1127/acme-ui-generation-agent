"use client";
import { CheckCircleIcon, CheckIcon, CircleAlertIcon, CopyIcon, DownloadIcon, ImageIcon, Loader2Icon, MaximizeIcon, MonitorIcon, PencilLineIcon, SmartphoneIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "cn";
import { Artifact, ArtifactAction, ArtifactActions, ArtifactContent, ArtifactHeader } from "@/components/ai-elements/artifact";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import registry from "~/generated/registry.json";
import { checkDesign, rules } from "~/lib/design-check";
import { download } from "~/lib/download";
import { connect } from "~/lib/preview";
import { complete, ENTRY, shared } from "~/lib/project";
import { partial, type State } from "~/lib/use-agent";
import { useDemo } from "./agent";
import { CodeView, Source } from "./code";
import { useSettings } from "./settings";

const sizes = { desktop: 1280, phone: 390 };

/* zoom이 null이면 칸 너비에 맞춥니다. */
function Preview({ files, width, zoom, onScale }: { files: State["files"]; width: number; zoom: number | null; onScale: (k: number) => void }) {
  const { t, theme } = useSettings();
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const link = useRef<ReturnType<typeof connect> | null>(null);
  const [room, setRoom] = useState({ w: 0, h: 0 });
  const first = useRef(theme);

  useEffect(() => {
    link.current = connect(frame.current!);
    frame.current!.src = "/preview";
    const ob = new ResizeObserver(([e]) => setRoom({ w: e.contentRect.width, h: e.contentRect.height }));
    ob.observe(box.current!);
    return () => { link.current?.close(); ob.disconnect(); };
  }, []);
  useEffect(() => { if (complete(files)) void link.current?.render(files, first.current); }, [files]);
  useEffect(() => { first.current = theme; link.current?.theme(theme); }, [theme]);

  const phone = width < 600;
  const fit = Math.min(1, room.w / (phone ? width + 32 : width)) || 1;
  const k = zoom ?? fit;
  const real = phone ? width : room.w / k;
  const pad = phone ? 16 : 0;
  useEffect(() => onScale(k), [k, onScale]);
  return (
    <div ref={box} id="preview" className="relative h-full overflow-auto bg-muted">
      <iframe ref={frame} title={t("preview")} sandbox="allow-scripts" className={cn("absolute border-0 bg-background", phone && "rounded-lg ring-1 ring-border")}
        style={{ top: pad, left: Math.max(0, (room.w - real * k) / 2), width: real, height: room.h ? (room.h - pad * 2) / k : "100%", transformOrigin: "0 0", transform: `scale(${k})` }} />
    </div>
  );
}

export function Stage() {
  const { lang, t } = useSettings();
  const { state, phone } = useDemo();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [device, setDevice] = useState<"desktop" | "phone">(phone ? "phone" : "desktop");
  const [zoom, setZoom] = useState<number | null>(null);
  const [scale, setScale] = useState(1);
  const [path, setPath] = useState(ENTRY);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canFill, setCanFill] = useState(false);
  useEffect(() => { setDevice(phone ? "phone" : "desktop"); setZoom(null); }, [phone]);
  useEffect(() => setCanFill(document.fullscreenEnabled), []);
  useEffect(() => { if (!copied) return; const id = setTimeout(() => setCopied(false), 2000); return () => clearTimeout(id); }, [copied]);

  const report = useMemo(() => checkDesign(state.files, registry.icons), [state.files]);
  const good = report.passed === report.total;
  const writing = state.items.findLast((i) => i.kind === "tool" && i.state === "run");
  const draft = writing?.kind === "tool" && writing.name === "write_file" ? partial(writing.args, "content") : "";
  const has = complete(state.files);
  const file = path in state.files || path in shared ? path : ENTRY;
  const step = (d: number) => setZoom(Math.min(1.5, Math.max(0.3, Math.round((scale + d) * 10) / 10)));

  return (
    <section aria-label={t("screen")} className="h-full min-h-0">
      <Artifact className="h-full rounded-none border-none shadow-none">
        <ArtifactHeader className="gap-2 bg-muted/50 px-3 py-2">
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList><TabsTrigger value="preview">{t("preview")}</TabsTrigger><TabsTrigger value="code">{t("code")}</TabsTrigger></TabsList>
          </Tabs>
          <ArtifactActions>
            {has && !draft && (
              <Button size="sm" variant="ghost" onClick={() => setOpen(true)} aria-label={t("rules", { n: report.passed, t: report.total })} className={good ? "text-green-700 hover:text-green-700 dark:text-green-500" : "text-amber-700 hover:text-amber-700 dark:text-amber-400"}>
                {good ? <CheckCircleIcon /> : <CircleAlertIcon />}<span className="tabular-nums">{report.passed}/{report.total}</span>
              </Button>
            )}
            {tab === "preview" ? (
              <>
                <ArtifactAction icon={device === "phone" ? MonitorIcon : SmartphoneIcon} tooltip={t(device === "phone" ? "toDesktop" : "toPhone")} disabled={!has} onClick={() => { setDevice(device === "phone" ? "desktop" : "phone"); setZoom(null); }} />
                <ArtifactAction className="max-sm:hidden" icon={ZoomOutIcon} tooltip={t("zoomOut")} disabled={!has || scale <= 0.3} onClick={() => step(-0.1)} />
                <ArtifactAction className="max-sm:hidden" icon={ZoomInIcon} tooltip={t("zoomIn")} disabled={!has || scale >= 1.5} onClick={() => step(0.1)} />
                {canFill && <ArtifactAction icon={MaximizeIcon} tooltip={t("full")} disabled={!has} onClick={() => void document.getElementById("preview")?.requestFullscreen()} />}
              </>
            ) : (
              <ArtifactAction icon={copied ? CheckIcon : CopyIcon} tooltip={copied ? t("copied") : t("copy")} disabled={!has} onClick={() => navigator.clipboard.writeText(state.files[file] ?? shared[file] ?? "").then(() => setCopied(true), () => {})} />
            )}
            <ArtifactAction icon={DownloadIcon} tooltip={t("zip")} disabled={!has} onClick={() => void download(state.files)} />
          </ArtifactActions>
        </ArtifactHeader>
        <ArtifactContent className="relative overflow-hidden p-0">
          <div className={cn("absolute inset-0", tab !== "preview" && "invisible")}><Preview files={state.files} width={sizes[device]} zoom={zoom} onScale={setScale} /></div>
          {tab === "code" && <div className="absolute inset-0 bg-background"><CodeView files={state.files} path={file} onPath={setPath} /></div>}
          {draft && (
            <div className="absolute inset-0 flex flex-col bg-background">
              <p className="flex items-center gap-2 border-b px-4 py-2 text-sm font-medium"><PencilLineIcon className="size-4" />{t("writing", { f: partial((writing as { args: string }).args, "path").replace(/^\/?src\//, "") })}</p>
              <div className="min-h-0 flex-1"><Source code={draft} live /></div>
            </div>
          )}
          {!has && !draft && tab === "preview" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background text-muted-foreground">
              {state.running ? <Loader2Icon className="size-8 animate-spin" /> : <ImageIcon className="size-8" />}
              <p>{t(state.running ? "waiting" : "noScreen")}</p>
            </div>
          )}
        </ArtifactContent>
      </Artifact>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>{t("rulesTitle")}</DialogTitle><DialogDescription>{t("rules", { n: report.passed, t: report.total })}. {t("rulesNote")}</DialogDescription></DialogHeader>
          <ul className="divide-y text-sm">
            {rules.map((r) => {
              const hits = report.findings.filter((f) => f.rule === r.id);
              return (
                <li key={r.id} className="flex gap-3 py-2.5">
                  {hits.length ? <CircleAlertIcon aria-label={t("issues", { n: hits.length })} className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" /> : <CheckCircleIcon aria-label={t("clean")} className="mt-0.5 size-4 shrink-0 text-green-600 dark:text-green-500" />}
                  <div className="min-w-0">
                    <p>{r[lang]}</p>
                    {hits.slice(0, 4).map((h, i) => <button key={i} type="button" onClick={() => { setPath(h.file); setTab("code"); setOpen(false); }} className="block max-w-full truncate font-mono text-xs text-muted-foreground underline-offset-2 hover:underline">{h.file.replace("/src/", "")}:{h.line} {h.found}</button>)}
                  </div>
                </li>
              );
            })}
          </ul>
        </DialogContent>
      </Dialog>
    </section>
  );
}
