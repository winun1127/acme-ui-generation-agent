/* 첫 화면에 쓰는 축소 이미지를 만듭니다. 앱을 켠 뒤 node scripts/shots.mjs [주소] */
import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] ?? "http://localhost:3000";
const { files, templates } = JSON.parse(readFileSync("src/generated/registry.json", "utf8"));
const jobs = Object.entries(templates).map(([id, code]) => ({ id, own: { "/src/App.tsx": code }, phone: id === "driver" }));
for (const f of (existsSync("public/recordings") ? readdirSync("public/recordings") : []).filter((f) => f.endsWith(".json"))) {
  const { id, trace, phone } = JSON.parse(readFileSync(`public/recordings/${f}`, "utf8"));
  const own = {};
  for (const [, a] of trace) if (a.a === "result" && a.write) own[a.write.path] = a.write.content;
  jobs.push({ id, own, phone });
}
const browser = await chromium.launch();
await Promise.all(jobs.map(async ({ id, own, phone }) => {
  const page = await browser.newPage({ viewport: phone ? { width: 390, height: 780 } : { width: 1280, height: 800 }, deviceScaleFactor: phone ? 1.5 : 1 });
  await page.goto(`${base}/robots.txt`).catch(() => {});
  await page.setContent(`<style>*{margin:0}iframe{border:0;width:100vw;height:100vh}</style><iframe src="${base}/preview" sandbox="allow-scripts"></iframe>`);
  await page.waitForTimeout(1500);
  await page.evaluate((m) => document.querySelector("iframe").contentWindow.postMessage(m, "*"), { type: "render", id: 1, files: { ...files, ...own }, theme: "light" });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `public/shots/${id}.png` });
  console.log(id);
}));
await browser.close();
