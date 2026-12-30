/* 미리보기 iframe 안에서 도는 작은 번들러. 서버 없이 TSX를 변환해 바로 그립니다.
   이 문서는 출처가 없는 sandbox iframe이고 CSP로 네트워크도 막혀 있습니다. */
import * as React from "react";
import * as ReactDOM from "react-dom";
import * as Jsx from "react/jsx-runtime";
import { createRoot, type Root } from "react-dom/client";
import { transform } from "sucrase";

type Files = Record<string, string>;
const externals: Record<string, unknown> = { react: React, "react-dom": ReactDOM, "react/jsx-runtime": Jsx };
const compiled = new Map<string, string>();
let root: Root | null = null;
let errors: string[] = [];

const text = (e: unknown) => (e instanceof Error ? e.message : String(e));
const send = (msg: object) => parent.postMessage({ source: "acme-preview", ...msg }, "*");

function compile(path: string, code: string) {
  const key = `${path}\n${code}`;
  let out = compiled.get(key);
  if (!out) {
    out = transform(code, { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true, filePath: path }).code;
    compiled.set(key, out);
  }
  return out;
}

function load(files: Files, entry: string) {
  const cache: Record<string, { exports: Record<string, unknown> }> = {};
  const find = (base: string) => [base, `${base}.tsx`, `${base}.ts`, `${base}/index.ts`, `${base}/index.tsx`].find((p) => p in files);
  const run = (path: string): unknown => {
    if (cache[path]) return cache[path].exports;
    const mod = (cache[path] = { exports: {} as Record<string, unknown> });
    const need = (id: string) => {
      if (id in externals) return externals[id];
      if (id.endsWith(".css")) return {};
      const base = id.startsWith("@/") ? `/src/${id.slice(2)}` : id.startsWith(".") ? new URL(id, `file://${path}`).pathname : null;
      const hit = base && find(base);
      if (!hit) throw new Error(`${path}: cannot resolve "${id}". Only react and files under @/ are available.`);
      return run(hit);
    };
    new Function("require", "module", "exports", `${compile(path, files[path])}\n//# sourceURL=${path}`)(need, mod, mod.exports);
    return mod.exports;
  };
  return run(entry) as { default?: React.ComponentType };
}

class Boundary extends React.Component<{ children: React.ReactNode }, { error?: string }> {
  state: { error?: string } = {};
  static getDerivedStateFromError(e: unknown) { return { error: text(e) }; }
  componentDidCatch(e: unknown) { errors.push(text(e)); send({ type: "crash", message: text(e) }); }
  render() { return this.state.error ? <Crash message={this.state.error} /> : this.props.children; }
}

const Crash = ({ message }: { message: string }) => (
  <div className="p-6"><p className="text-title font-bold text-stop">화면을 그리지 못했습니다</p><pre className="mt-2 font-mono text-label whitespace-pre-wrap text-ink-soft">{message}</pre></div>
);

/** 가로로 넘치는 요소를 찾습니다. 스스로 스크롤되는 상자 안쪽은 제외합니다. */
function overflow(): string[] {
  const width = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= width + 1) return [];
  const out: string[] = [];
  const walk = (el: Element) => {
    if (out.length >= 3) return;
    if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(el).overflowX)) return;
    const wide = [...el.children].filter((c) => c.getBoundingClientRect().right > width + 1);
    if (!wide.length) {
      if (el.getBoundingClientRect().right > width + 1) out.push(`<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 40)}"`);
      return;
    }
    wide.forEach(walk);
  };
  walk(document.getElementById("root")!);
  return out.length ? out : ["page"];
}

const settle = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function render(msg: { id: number; files: Files; theme: string; lang: string }) {
  document.documentElement.dataset.theme = msg.theme;
  document.documentElement.lang = msg.lang;
  errors = [];
  root?.unmount();
  root = createRoot(document.getElementById("root")!, { onUncaughtError: (e) => errors.push(text(e)) });
  try {
    const App = load(msg.files, "/src/App.tsx").default;
    if (typeof App !== "function") throw new Error("/src/App.tsx must have a default export component.");
    root.render(<Boundary><App /></Boundary>);
  } catch (e) {
    errors.push(text(e));
    root.render(<Crash message={text(e)} />);
  }
  await settle(450);
  const body = document.getElementById("root")!;
  if (!errors.length && !body.textContent?.trim()) errors.push("Nothing was rendered.");
  send({ type: "result", id: msg.id, width: innerWidth, errors: [...new Set(errors)].slice(0, 5), overflow: errors.length ? [] : overflow() });
}

const log = console.error;
console.error = (...a) => {
  const line = a.map(String).join(" ");
  if (/unique "key"|not recognized|Invalid prop|cannot be a descendant|cannot contain/i.test(line)) errors.push(line.slice(0, 300));
  log(...a);
};
addEventListener("error", (e) => errors.push(e.message));
addEventListener("unhandledrejection", (e) => errors.push(text(e.reason)));
/* 생성된 화면의 링크와 양식이 미리보기를 떠나지 않게 합니다. */
document.addEventListener("click", (e) => (e.target as Element).closest?.("a[href]") && e.preventDefault(), true);
document.addEventListener("submit", (e) => e.preventDefault(), true);

addEventListener("message", (e) => {
  if (e.source !== parent) return;
  if (e.data?.type === "render") void render(e.data);
  if (e.data?.type === "theme") document.documentElement.dataset.theme = e.data.theme;
});
send({ type: "ready" });
