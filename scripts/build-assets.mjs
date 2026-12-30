/* 디자인 시스템 원본에서 미리보기 런타임, 글꼴, Agent가 읽을 문서를 만듭니다. */
import { build } from "esbuild";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const read = (p) => readFile(p, "utf8");
const names = async (dir) => (await readdir(dir)).sort();

/* 타입 선언과 함수 머리만 모아 Agent에게 줄 속성 문서로 씁니다. */
function signatures(code) {
  const keys = (name) => {
    const body = code.match(new RegExp(`^const ${name} = \\{([\\s\\S]*?)^\\}`, "m"))?.[1] ?? "";
    return [...body.matchAll(/^ {2}(\w+):/gm)].map((m) => `"${m[1]}"`).join(" | ");
  };
  const out = [];
  let block = null;
  for (const line of code.split("\n")) {
    if (block) { block.push(line); if (line.startsWith("}")) { out.push(block.join("\n")); block = null; } }
    else if (/^(export )?type /.test(line)) { if (line.endsWith("{")) block = [line]; else out.push(line); }
    else if (/^export (function|const) \w+.*(\{|;)$/.test(line)) out.push(line.replace(/ \{$/, ";").replace(/ => <.*$/, ";"));
  }
  return out.join("\n").replace(/keyof typeof (tones|sizes)/g, (_, n) => keys(n));
}

await mkdir("public/preview", { recursive: true });
await mkdir("public/fonts", { recursive: true });
await mkdir("src/generated", { recursive: true });

await build({
  entryPoints: ["preview/runtime.tsx"], outfile: "public/preview/runtime.js", bundle: true, minify: true,
  format: "iife", target: "es2022", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning",
});
await cp("node_modules/@tailwindcss/browser/dist/index.global.js", "public/preview/tailwind.js");

const wanted = "node_modules/wanted-sans/fonts/webfonts/variable/split";
await cp(`${wanted}/woff2`, "public/fonts/wanted", { recursive: true });
await cp("node_modules/wanted-sans/fonts/OFL.txt", "public/fonts/wanted/OFL.txt");
await cp("node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", "public/fonts/jetbrains-mono.woff2");
await cp("node_modules/@fontsource-variable/jetbrains-mono/LICENSE", "public/fonts/jetbrains-mono-LICENSE.txt");
const fonts = (await read(`${wanted}/WantedSansVariable.css`)).replaceAll("./woff2/", "/fonts/wanted/").replaceAll("woff2-variations", "woff2")
  + `\n@font-face{font-family:"JetBrains Mono Variable";font-display:swap;font-weight:100 800;src:url("/fonts/jetbrains-mono.woff2") format("woff2")}`;
await writeFile("public/fonts/fonts.css", fonts);

const tokens = await read("registry/acme/tokens.css");
await writeFile("public/preview/index.html", `<!doctype html>
<html lang="ko" data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>미리보기</title>
<link rel="stylesheet" href="/fonts/fonts.css">
<style type="text/tailwindcss">@import "tailwindcss";
${tokens}</style>
<script src="/preview/tailwind.js"></script>
</head>
<body><div id="root"></div><script src="/preview/runtime.js"></script></body>
</html>
`);

const files = { "/src/lib/cx.ts": await read("registry/acme/lib/cx.ts"), "/src/styles/tokens.css": tokens };
const props = {};
for (const f of await names("registry/acme/components")) {
  const code = await read(`registry/acme/components/${f}`);
  files[`/src/components/acme/${f}`] = code;
  props[f.replace(/\.tsx?$/, "")] = signatures(code);
}
const demos = {};
for (const f of await names("registry/acme/demos")) demos[f.replace(".tsx", "")] = await read(`registry/acme/demos/${f}`);
const templates = {};
for (const f of await names("templates")) templates[f.replace(".tsx", "")] = await read(`templates/${f}`);
const iconSource = files["/src/components/acme/icon.tsx"];
const icons = [...iconSource.slice(iconSource.indexOf("const paths"), iconSource.indexOf("} as const")).matchAll(/^ {2}"?([\w-]+)"?:/gm)].map((m) => m[1]);
await writeFile("src/generated/registry.json", JSON.stringify({ files, props, demos, templates, icons }));
await writeFile("src/generated/demos.ts", `"use client";\nimport type { ComponentType } from "react";\n${Object.keys(demos).map((d, i) => `import D${i} from "@/demos/${d}";`).join("\n")}\nexport const demos: Record<string, ComponentType> = {\n${Object.keys(demos).map((d, i) => `  "${d}": D${i},`).join("\n")}\n};\n`);
console.log(`컴포넌트 파일 ${Object.keys(props).length}개, 예제 ${Object.keys(demos).length}개, 아이콘 ${icons.length}개`);
