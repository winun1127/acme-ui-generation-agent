"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "cn";
import { FileTree, FileTreeFile, FileTreeFolder } from "@/components/ai-elements/file-tree";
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
    <div ref={box} tabIndex={0} className="h-full overflow-auto bg-background font-mono text-xs leading-5">
      <div className="flex min-w-max py-4">
        <pre aria-hidden className="sticky left-0 bg-background pr-4 pl-4 text-right text-muted-foreground select-none">{code.split("\n").map((_, i) => i + 1).join("\n")}</pre>
        <pre className={cn("pr-6", live && "caret")}><code>{body}</code></pre>
      </div>
    </div>
  );
}

type Node = { name: string; path: string; children?: Node[] };
function tree(paths: string[]): Node[] {
  const root: Node[] = [];
  for (const p of paths) {
    let at = root;
    const parts = p.slice(1).split("/");
    parts.forEach((name, i) => {
      const path = `/${parts.slice(0, i + 1).join("/")}`;
      let n = at.find((x) => x.path === path);
      if (!n) at.push((n = { name, path, children: i < parts.length - 1 ? [] : undefined }));
      at = n.children ?? [];
    });
  }
  const sort = (l: Node[]) => { l.sort((a, b) => +!!b.children - +!!a.children || a.name.localeCompare(b.name)); l.forEach((n) => n.children && sort(n.children)); return l; };
  return sort(root);
}
const Branch = ({ nodes }: { nodes: Node[] }) => nodes.map((n) => (n.children ? <FileTreeFolder key={n.path} path={n.path} name={n.name}><Branch nodes={n.children} /></FileTreeFolder> : <FileTreeFile key={n.path} path={n.path} name={n.name} title={n.path} />));

export function CodeView({ files, path, onPath }: { files: Files; path: string; onPath: (p: string) => void }) {
  const { t } = useSettings();
  const nodes = useMemo(() => tree([...Object.keys(shared), ...Object.keys(files)]), [files]);
  /* Agent가 만든 파일이 먼저 보이도록 디자인 시스템 폴더는 접어 둡니다. */
  const [open, setOpen] = useState(() => new Set(["/src", "/src/components", ...(path.includes("/acme/") ? ["/src/components/acme"] : [])]));
  const code = files[path] ?? shared[path] ?? "";
  return (
    <div className="flex h-full flex-col md:flex-row">
      <div className="hidden w-1/4 min-w-48 shrink-0 overflow-auto border-r md:block">
        <FileTree aria-label={t("code")} className="rounded-none border-0 text-xs" expanded={open} onExpandedChange={setOpen} selectedPath={path} onSelect={(p) => { if (p in files || p in shared) onPath(p); else setOpen((o) => { const n = new Set(o); if (!n.delete(p)) n.add(p); return n; }); }}><Branch nodes={nodes} /></FileTree>
      </div>
      <select aria-label={t("code")} value={path} onChange={(e) => onPath(e.target.value)} className="h-10 border-b bg-background px-3 font-mono text-xs md:hidden">
        <optgroup label={t("yours")}>{Object.keys(files).sort().map((p) => <option key={p}>{p}</option>)}</optgroup>
        <optgroup label={t("shared")}>{Object.keys(shared).sort().map((p) => <option key={p}>{p}</option>)}</optgroup>
      </select>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <p className="border-b px-4 py-2 font-mono text-xs text-muted-foreground max-md:hidden">{path.slice(1)}{path in shared && ` · ${t("shared")}`}</p>
        <div className="min-h-0 flex-1"><Source code={code} /></div>
      </div>
    </div>
  );
}
