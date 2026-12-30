import { catalog } from "#registry/catalog.ts";

export type Finding = { rule: string; file: string; line: number; found: string };
export type RuleInfo = { id: string; ko: string; en: string; fix: string };

const palette = "(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}|white|black";
const native: Record<string, string> = { button: "Button", input: "TextField, Checkbox", select: "Select", textarea: "TextArea", table: "DataTable", dialog: "Dialog, Drawer" };
const known = new Set([...catalog.flatMap((c) => c.exports), "iconNames"]);
const componentNames = catalog.flatMap((c) => c.exports).join("|");

type Rule = RuleInfo & { scan: (code: string, icons: Set<string>) => { index: number; found: string }[] };
const all = (re: RegExp) => (code: string) => [...code.matchAll(re)].map((m) => ({ index: m.index, found: m[0].trim().slice(0, 80) }));

/** 원본의 "지정된 토큰과 컴포넌트를 반드시 쓴다"는 규칙을 기계가 셀 수 있는 항목으로 나눈 것입니다. */
export const rules: Rule[] = [
  { id: "token-color", ko: "색은 토큰으로만", en: "Token colors only", fix: "Use semantic colors such as bg-surface, text-ink-soft, border-line, text-stop.",
    scan: all(new RegExp(`\\b(?:bg|text|border|ring|fill|stroke|from|to|via|divide|outline|decoration|accent)-(?:${palette})\\b|-\\[(?:#[0-9a-fA-F]{3,8}|(?:rgb|hsl|oklch|color)[^\\]]*)\\]|\\b(?:color|background|backgroundColor|borderColor|fill|stroke)\\s*[:=]\\s*\\{?["'\`](?:#[0-9a-fA-F]{3,8}|(?:rgb|hsl|oklch)a?\\()`, "g")) },
  { id: "token-type", ko: "글자 크기는 토큰으로만", en: "Token type sizes only", fix: "Use text-caption, text-label, text-body, text-title, text-heading or text-figure.",
    scan: all(/\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b|\btext-\[\d[^\]]*\]|\bfontSize\s*:/g) },
  { id: "token-shape", ko: "모서리와 그림자는 토큰으로만", en: "Token radius and shadow only", fix: "Use rounded-edge, rounded-panel, rounded-pill and shadow-lift.",
    scan: all(/\brounded(?:-(?:[trbl]{1,2}|s|e))?-(?:xs|sm|md|lg|xl|[2-4]xl|full|\[[^\]]+\])(?![\w-])|\bshadow-(?:xs|sm|md|lg|xl|2xl|inner|\[[^\]]+\])(?![\w-])|\bborderRadius\s*:/g) },
  { id: "use-component", ko: "있는 컴포넌트를 다시 만들지 않기", en: "Reuse existing components", fix: "Replace native elements with the matching design system component.",
    scan: (code) => [
      ...[...code.matchAll(/<(button|input|select|textarea|table|dialog)[\s>]/g)].map((m) => ({ index: m.index, found: `<${m[1]}> (${native[m[1]]})` })),
      ...[...code.matchAll(/\bfixed inset-0\b/g)].map((m) => ({ index: m.index, found: "hand-made overlay (Dialog, Drawer)" })),
      ...[...code.matchAll(/(?<![\w.])(?:window\.)?(alert|confirm|prompt)\(["'`]/g)].map((m) => ({ index: m.index, found: `${m[1]}() (Notice, Dialog)` })),
    ] },
  { id: "known-export", ko: "실제로 있는 컴포넌트만 쓰기", en: "Import only what exists", fix: "Import only names listed in the component catalog from \"@/components/acme\".",
    scan: (code) => [...code.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+["']@\/components\/acme[^"']*["']/g)].flatMap((m) =>
      m[1].split(",").map((n) => n.trim()).filter((n) => n && !n.startsWith("type ") && !m[0].startsWith("import type")).map((n) => n.split(/\s+as\s+/)[0])
        .filter((n) => !known.has(n) && !/^(Column|Status|Series|NavItem|IconName|FlowNode|FlowEdge|BoardLane|Slot|TimelineItem|TabItem|Option|\w+Props)$/.test(n)).map((n) => ({ index: m.index, found: n }))) },
  { id: "known-icon", ko: "실제로 있는 아이콘만 쓰기", en: "Use only existing icons", fix: "Pick a name from the icon list in the instructions.",
    scan: (code, icons) => [...code.matchAll(/\b(?:icon|iconEnd)(?:=|:\s*)\{?["']([\w-]+)["']|<Icon\s[^>]*?\bname=["']([\w-]+)["']/g)].filter((m) => !icons.has(m[1] ?? m[2])).map((m) => ({ index: m.index, found: m[1] ?? m[2] })) },
  { id: "no-emoji", ko: "이모지를 아이콘으로 쓰지 않기", en: "No emoji as icons", fix: "Remove the emoji or use the Icon component.",
    scan: all(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu) },
  { id: "one-brand", ko: "주요 버튼은 한 화면에 하나", en: "One primary button", fix: "Keep tone=\"brand\" on the single most important action and use the default tone elsewhere.",
    scan: (code) => {
      /* 팝업은 따로 뜨는 화면이므로 그 안의 주요 버튼은 따로 셉니다. */
      const popups = [...code.matchAll(/<(Dialog|Drawer)\b[\s\S]*?<\/\1>/g)];
      const layers = [{ index: 0, text: popups.reduce((c, p) => c.replace(p[0], () => " ".repeat(p[0].length)), code) }, ...popups.map((p) => ({ index: p.index, text: p[0] }))];
      return layers.flatMap((l) => [...l.text.matchAll(/<Button\b(?:[^>]|=>)*?\btone=["']brand["']/g)].slice(1).map((m) => ({ index: l.index + m.index, found: "tone=\"brand\"" })));
    } },
  { id: "no-restyle", ko: "컴포넌트의 색과 모양을 덮어쓰지 않기", en: "Do not restyle components", fix: "Use className on components for layout only (width, margin, flex, grid).",
    scan: all(new RegExp(`<(?:${componentNames})\\b(?:[^>"'{]|"[^"]*"|'[^']*'|\\{[^{}]*\\})*?\\bclassName=["'][^"']*\\b(?:bg-|border-|rounded-|shadow-)[^"']*["']`, "g")) },
  { id: "image-alt", ko: "이미지에 설명 넣기", en: "Describe images", fix: "Add alt text to every <img>.",
    scan: all(/<img\b(?![^>]*\balt=)[^>]*>/g) },
];

/** Icon은 글자색을 className으로 받는 것이 정상이라 색 덮어쓰기에서 뺍니다. */
export function checkDesign(files: Record<string, string>, icons: string[]) {
  const set = new Set(icons);
  const findings: Finding[] = [];
  for (const [file, code] of Object.entries(files)) {
    if (!/\.(tsx|ts|jsx)$/.test(file)) continue;
    for (const rule of rules) {
      for (const hit of rule.scan(code, set)) {
        findings.push({ rule: rule.id, file, line: code.slice(0, hit.index).split("\n").length, found: hit.found });
      }
    }
  }
  const broken = new Set(findings.map((f) => f.rule));
  return { findings, passed: rules.length - broken.size, total: rules.length };
}

/** 쓰기만 하고 가져오지 않은 Anvil 컴포넌트를 import에 더합니다. 이런 실수로 모델을 다시 부르지 않게 합니다. */
const exported = new Set(catalog.flatMap((c) => c.exports));
export function addImports(code: string): { code: string; added: string[] } {
  const added = [...new Set([...code.matchAll(/<([A-Z]\w+)/g)].map((m) => m[1]))]
    .filter((n) => exported.has(n) && !new RegExp(`import[^;]*\\b${n}\\b[^;]*from|(?:function|const|class)\\s+${n}\\b`).test(code));
  if (!added.length) return { code, added };
  const has = /import\s*\{([^}]*?),?\s*\}\s*from\s*(["']@\/components\/acme["'])/;
  return { added, code: has.test(code) ? code.replace(has, (_, names, from) => `import {${names}, ${added.join(", ")} } from ${from}`) : `import { ${added.join(", ")} } from "@/components/acme";\n${code}` };
}
