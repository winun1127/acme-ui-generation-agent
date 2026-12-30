"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, Icon, IconButton, Segmented } from "@/components/acme";
import { cx } from "@/lib/cx";
import registry from "~/generated/registry.json";
import { checkDesign, rules } from "~/lib/design-check";
import { connect } from "~/lib/preview";
import { complete, ENTRY, toZip } from "~/lib/project";
import { partial, type State } from "~/lib/use-agent";
import { CodeView, Source } from "./code";
import { useSettings } from "./settings";

const sizes = { desktop: 1280, phone: 390 };

function Preview({ files, width }: { files: State["files"]; width: number }) {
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
  const k = phone ? Math.min(1, room.w / (width + 32)) : Math.min(1, room.w / width);
  const real = phone ? width : Math.max(width, room.w);
  const pad = phone ? 16 : 0;
  return (
    <div ref={box} className="relative h-full overflow-hidden bg-sunken">
      <iframe ref={frame} title={t("preview")} sandbox="allow-scripts" className={cx("absolute top-0 left-1/2 origin-top border-0 bg-canvas", phone && "rounded-panel ring-1 ring-line-strong")}
        style={{ width: real, height: room.h ? room.h / k - (pad * 2) / k : "100%", marginTop: pad, transform: `translateX(-50%) scale(${k})` }} />
    </div>
  );
}

export function Stage({ state, phone, narrow }: { state: State; phone?: boolean; narrow: React.ReactNode }) {
  const { lang, t } = useSettings();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [device, setDevice] = useState<"desktop" | "phone">(phone ? "phone" : "desktop");
  const [path, setPath] = useState(ENTRY);
  const [open, setOpen] = useState(false);
  useEffect(() => setDevice(phone ? "phone" : "desktop"), [phone]);

  const report = useMemo(() => checkDesign(state.files, registry.icons), [state.files]);
  const writing = state.items.findLast((i) => i.kind === "tool" && i.state === "run");
  const draft = writing?.kind === "tool" && writing.name === "write_file" ? partial(writing.args, "content") : "";
  const has = complete(state.files);
  const file = path in state.files || path.includes("/acme/") || path.includes("/lib/") || path.includes("/styles/") ? path : ENTRY;

  const download = async () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await toZip(state.files));
    a.download = "acme-screen.zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <section aria-label={t("screen")} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex min-h-14 flex-wrap items-center gap-2 border-b border-line bg-surface px-3 py-2">
        {narrow}
        <Segmented size="sm" label={t("view")} value={tab} onChange={setTab} options={[{ value: "preview", label: t("preview") }, { value: "code", label: t("code") }]} />
        {tab === "preview" && <span className="hidden sm:block"><Segmented size="sm" label={t("device")} value={device} onChange={setDevice} options={[{ value: "desktop", label: t("desktop") }, { value: "phone", label: t("phone") }]} /></span>}
        <span className="ml-auto" />
        {has && !draft && (
          <button type="button" onClick={() => setOpen(true)} className={cx("inline-flex h-8 items-center gap-1.5 rounded-edge px-2.5 text-label font-semibold", report.passed === report.total ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn")}>
            <Icon name={report.passed === report.total ? "check" : "warning"} size={14} />
            <span className="hidden sm:inline">{t("rules", { n: report.passed, t: report.total })}</span>
            <span className="tabular-nums sm:hidden" aria-label={t("rules", { n: report.passed, t: report.total })}>{report.passed}/{report.total}</span>
          </button>
        )}
        <IconButton size="sm" icon="download" label={t("zip")} disabled={!has} onClick={download} />
      </div>
      <div className="relative min-h-0 flex-1">
        <div className={cx("absolute inset-0", tab !== "preview" && "invisible")}><Preview files={state.files} width={sizes[device]} /></div>
        {tab === "code" && <div className="absolute inset-0"><CodeView files={state.files} path={file} onPath={setPath} /></div>}
        {draft && (
          <div className="absolute inset-0 flex flex-col bg-surface">
            <p className="flex items-center gap-2 border-b border-line bg-brand px-4 py-2 text-label font-semibold text-on-brand"><Icon name="edit" size={14} />{t("writing", { f: partial((writing as { args: string }).args, "path").replace(/^\/?src\//, "") })}</p>
            <div className="min-h-0 flex-1"><Source code={draft} live /></div>
          </div>
        )}
        {!has && !draft && tab === "preview" && (
          <div className="absolute inset-0 grid place-items-center bg-sunken">
            <div className="flex flex-col items-center gap-4 text-ink-faint">
              <Icon name="anvil" size={56} className={state.running ? "animate-[av-pulse_1.4s_ease-in-out_infinite]" : undefined} />
              {state.running && <p className="text-body">{t("waiting")}</p>}
            </div>
          </div>
        )}
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("rulesTitle")} note={t("rulesNote")}>
        <ul className="flex flex-col">
          {rules.map((r) => {
            const hits = report.findings.filter((f) => f.rule === r.id);
            return (
              <li key={r.id} className="flex gap-3 border-b border-line py-2.5 text-label last:border-b-0">
                <Icon name={hits.length ? "warning" : "check"} size={16} label={hits.length ? t("issues", { n: hits.length }) : t("clean")} className={cx("mt-0.5", hits.length ? "text-warn" : "text-ok")} />
                <div className="min-w-0">
                  <p className="font-semibold">{r[lang]}</p>
                  {hits.slice(0, 4).map((h, i) => <button key={i} type="button" onClick={() => { setPath(h.file); setTab("code"); setOpen(false); }} className="block max-w-full truncate font-mono text-caption text-ink-soft underline-offset-2 hover:underline">{h.file.replace("/src/", "")}:{h.line} {h.found}</button>)}
                </div>
              </li>
            );
          })}
        </ul>
      </Dialog>
    </section>
  );
}
