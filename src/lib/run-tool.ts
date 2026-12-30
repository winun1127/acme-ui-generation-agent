import { catalog } from "#registry/catalog.ts";
import registry from "~/generated/registry.json";
import { schemas, type ToolName } from "./agent/tools";
import { addImports, checkDesign, rules } from "./design-check";
import { inspect } from "./preview";
import { ENTRY, full, isShared, type Files } from "./project";

export type Outcome = { output: string; failed?: boolean; issues?: number; write?: { path: string; content: string } };
const props = registry.props as Record<string, string>;
const demos = registry.demos as Record<string, string>;

const saved = (note: string, path: string, content: string): Outcome => {
  const { code, added } = addImports(content);
  return { output: added.length ? `${note} Added missing imports: ${added.join(", ")}.` : note, write: { path, content: code } };
};
const clean = (path: string) => {
  const p = path.startsWith("/") ? path : `/${path}`;
  return /^\/src\/[\w./-]{1,80}$/.test(p) && !p.includes("..") ? p : null;
};

/** Agent가 고른 도구를 방문자의 브라우저에서 실행합니다. */
export async function runTool(name: string, input: unknown, own: Files): Promise<Outcome> {
  const schema = schemas[name as ToolName];
  if (!schema) return { output: `Unknown tool: ${name}`, failed: true };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { output: `Invalid or cut-off input: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}. If the file was too long, split it into /src/parts files.`, failed: true };

  if (name === "get_component_docs") {
    const { names } = parsed.data as { names: string[] };
    const seen = new Set<string>();
    const found = catalog.filter((c) => c.exports.some((e) => names.includes(e)));
    const missing = names.filter((n) => !catalog.some((c) => c.exports.includes(n)));
    const parts = found.map((c) => {
      const types = seen.has(c.file) ? "" : `\nTypes:\n${props[c.file]}`;
      seen.add(c.file);
      return `## ${c.exports.join(", ")}${types}\nExample:\n${demos[c.demo]}`;
    });
    if (missing.length) parts.push(`Not in Anvil: ${missing.join(", ")}. Pick from the catalog or build it from tokens.`);
    return { output: parts.join("\n\n"), failed: !found.length };
  }
  if (name === "list_files") return { output: Object.keys(full(own)).sort().join("\n") };

  if (name === "read_file") {
    const path = clean((parsed.data as { path: string }).path);
    const code = path && full(own)[path];
    return code === null || code === undefined ? { output: "No such file.", failed: true } : { output: code.slice(0, 23_000) };
  }
  if (name === "write_file" || name === "edit_file") {
    const data = parsed.data as { path: string; content: string; old_text: string; new_text: string };
    const path = clean(data.path);
    if (!path) return { output: "The path must be under /src/.", failed: true };
    if (isShared(path)) return { output: "This file belongs to the design system and is read-only. Compose components in /src/App.tsx or /src/parts instead.", failed: true };
    if (name === "write_file") {
      if (!/\.(tsx|ts)$/.test(path)) return { output: "Only .tsx and .ts files can be written.", failed: true };
      return saved(`Wrote ${path} (${data.content.split("\n").length} lines).`, path, data.content);
    }
    const code = own[path];
    if (code === undefined) return { output: "No such file.", failed: true };
    const count = data.old_text ? code.split(data.old_text).length - 1 : 0;
    if (count !== 1) return { output: count ? `old_text occurs ${count} times. Include more surrounding text so it is unique.` : "old_text was not found. Read the file and copy the text exactly.", failed: true };
    return saved(`Edited ${path}.`, path, code.replace(data.old_text, () => data.new_text));
  }

  if (!own[ENTRY]) return { output: "/src/App.tsx does not exist yet.", failed: true };
  const [views, design] = [await inspect(own), checkDesign(own, registry.icons)];
  const lines = [...new Set(views.flatMap((v) => v.errors))].map((e) => `ERROR ${e}`);
  for (const v of views) if (v.overflow.length) lines.push(`OVERFLOW at ${v.width}px: ${v.overflow.join(", ")} is wider than the screen.`);
  for (const f of design.findings.slice(0, 20)) lines.push(`DESIGN ${f.file}:${f.line} ${f.found} -> ${rules.find((r) => r.id === f.rule)!.fix}`);
  /* 작은 모델은 한국어 문장에 한자 단어를 섞을 때가 있습니다. */
  for (const [file, code] of Object.entries(own)) for (const m of /[가-힣]/.test(code) ? code.matchAll(/[\p{Script=Han}]+/gu) : []) lines.push(`TEXT ${file}:${code.slice(0, m.index).split("\n").length} "${m[0]}" is Chinese. Write it in Korean.`);
  return { output: lines.length ? lines.join("\n") : "No problems. Rendered at 1280px and 390px without errors or overflow, and all design rules pass.", issues: lines.length };
}
