"use client";
import { useEffect, useMemo, useRef } from "react";
import { cx } from "@/lib/cx";
import { shared, type Files } from "~/lib/project";
import { useSettings } from "./settings";

const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|function|return|const|let|if|else|for|of|type|new|as|async|await|true|false|null|undefined)\b|(<\/?[A-Za-z][\w.]*|\/?>)|\b(\d[\d_.]*)\b/g;
const names = ["", "tok-com", "tok-str", "tok-key", "tok-tag", "tok-num"];

export function paint(code: string) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of code.matchAll(re)) {
    if (m.index > at) out.push(code.slice(at, m.index));
    out.push(<span key={m.index} className={names[m.findIndex((g, i) => i > 0 && g !== undefined)]}>{m[0]}</span>);
    at = m.index + m[0].length;
  }
  out.push(code.slice(at));
  return out;
}

export function Source({ code, live }: { code: string; live?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const body = useMemo(() => paint(code), [code]);
  useEffect(() => { if (live && box.current) box.current.scrollTop = box.current.scrollHeight; }, [code, live]);
  return (
    <div ref={box} tabIndex={0} className="h-full overflow-auto bg-surface font-mono text-caption">
      <div className="flex min-w-max py-4">
        <pre aria-hidden className="sticky left-0 bg-surface pr-4 pl-4 text-right text-ink-faint select-none">{code.split("\n").map((_, i) => i + 1).join("\n")}</pre>
        <pre className={cx("pr-6", live && "caret")}><code>{body}</code></pre>
      </div>
    </div>
  );
}

export function CodeView({ files, path, onPath }: { files: Files; path: string; onPath: (p: string) => void }) {
  const { t } = useSettings();
  const lists = [{ title: t("yours"), paths: Object.keys(files).sort() }, { title: t("shared"), paths: Object.keys(shared).sort() }];
  const code = files[path] ?? shared[path] ?? "";
  return (
    <div className="flex h-full flex-col md:flex-row">
      <nav aria-label={t("code")} className="hidden w-52 shrink-0 overflow-y-auto border-r border-line bg-canvas py-3 md:block">
        {lists.map((l) => (
          <div key={l.title} className="pb-4">
            <p className="px-4 pb-1 text-caption font-semibold text-ink-faint">{l.title}</p>
            {l.paths.map((p) => <button key={p} type="button" aria-current={p === path} onClick={() => onPath(p)} title={p} className={cx("block w-full truncate px-4 py-1 text-left font-mono text-caption -outline-offset-2", p === path ? "bg-brand-soft font-semibold text-ink" : "text-ink-soft hover:bg-sunken")}>{p.replace("/src/", "").replace("components/", "")}</button>)}
          </div>
        ))}
      </nav>
      <select aria-label={t("code")} value={path} onChange={(e) => onPath(e.target.value)} className="h-10 border-b border-line bg-canvas px-3 font-mono text-caption md:hidden">
        {lists.map((l) => <optgroup key={l.title} label={l.title}>{l.paths.map((p) => <option key={p}>{p}</option>)}</optgroup>)}
      </select>
      <div className="min-h-0 min-w-0 flex-1"><Source code={code} /></div>
    </div>
  );
}
