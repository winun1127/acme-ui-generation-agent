/* 화면 동작 검사. AI 응답은 가짜로 넣어 비용 없이 전체 흐름을 확인합니다.
   앱을 켠 뒤 node tests/e2e.mjs [주소] [화면 저장 폴더] */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] ?? "http://localhost:3000";
const dir = process.argv[3];
const good = readFileSync("templates/dashboard.tsx", "utf8");
const browser = await chromium.launch();
const problems = [];
const open = async (opts = {}) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: "ko-KR", ...opts });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/429|503|oops/.test(m.text()) && problems.push(m.text()));
  return page;
};
const shot = (page, name) => dir && page.screenshot({ path: `${dir}/${name}.png` });
const lines = (...e) => e.map((x) => JSON.stringify(x)).join("\n") + "\n";
const call = (id, name, input) => [{ t: "tool", id, name }, { t: "args", id, d: JSON.stringify(input) }, { t: "call", id, name, input }];
const end = (extra = {}) => ({ t: "end", append: [{ role: "assistant", content: "x" }], token: "t", finish: "stop", left: null, tokens: { input: 1, output: 1 }, ...extra });

async function generate() {
  const page = await open();
  const seen = [];
  const turns = [
    lines({ t: "think" }, ...call("1", "get_component_docs", { names: ["AppShell", "Stat", "Nope"] }), end({ left: 7 })),
    lines(...call("2", "write_file", { path: "/src/App.tsx", content: `import { Button } from "@/components/acme";\nexport default () => <div style={{ width: 2000 }} className="bg-blue-500"><Button icon="rocket">x</Button>{oops}</div>;` }), end()),
    lines(...call("3", "check_preview", {}), end()),
    lines(...call("4", "write_file", { path: "/src/components/acme/button.tsx", content: "x" }), ...call("5", "write_file", { path: "/src/App.tsx", content: good }), end()),
    lines(...call("6", "edit_file", { path: "/src/App.tsx", old_text: "오늘 출고 현황", new_text: "오늘의 출고" }), end()),
    lines(...call("7", "check_preview", {}), end()),
    lines({ t: "text", d: "출고 현황 화면을 만들었습니다." }, end()),
  ];
  await page.route("**/api/agent", async (r) => { seen.push(r.request().postDataJSON()); await r.fulfill({ body: turns[seen.length - 1], contentType: "application/x-ndjson" }); });
  await page.goto(base);
  await page.getByLabel("요청 내용").fill("출고 현황판을 만들어 줘");
  await page.getByRole("button", { name: "만들기", exact: true }).click();
  await page.getByText("출고 현황 화면을 만들었습니다.").waitFor({ timeout: 30000 });
  const out = seen.slice(1).map((b) => b.results.map((r) => r.output));
  assert.match(out[0][0], /Types:[\s\S]*Not in Anvil: Nope/);
  assert.match(out[2][0], /ERROR oops is not defined/);
  assert.match(out[2][0], /DESIGN .*bg-blue-500/);
  assert.match(out[2][0], /DESIGN .*rocket/);
  assert.match(out[3][0], /read-only/);
  assert.match(out[5][0], /No problems/, out[5][0]);
  await page.frameLocator("iframe:not([aria-hidden])").getByRole("heading", { name: "오늘의 출고" }).waitFor();
  await page.getByText("디자인 규칙 10개 중 10개 통과").waitFor();
  await page.waitForTimeout(700);
  await shot(page, "work");
  await page.reload();
  await page.frameLocator("iframe:not([aria-hidden])").getByRole("heading", { name: "오늘의 출고" }).waitFor();
  await page.getByRole("button", { name: "코드", exact: true }).click();
  await shot(page, "code");
  const [zip] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "코드 내려받기" }).click()]);
  if (dir) await zip.saveAs(`${dir}/screen.zip`);
}
async function sealed() {
  /* 생성된 코드가 바깥으로 나가거나 우리 사이트의 저장소를 읽지 못해야 합니다. */
  const page = await open();
  let leaked = false;
  await page.route("**/leak*", (r) => { leaked = true; return r.fulfill({ body: "" }); });
  const evil = `import { useEffect, useState } from "react";
export default function App() { const [s, set] = useState("wait"); useEffect(() => { (async () => { const out = [];
  try { await fetch("${base}/leak"); out.push("fetch"); } catch {} try { localStorage.x = 1; out.push("storage"); } catch {} try { void parent.document.title; out.push("parent"); } catch {}
  new Image().src = "${base}/leak.png"; try { open("${base}/leak"); } catch {} setTimeout(() => set("done:" + out.join()), 400); })(); }, []); return <p>{s}</p>; }`;
  let n = 0;
  await page.route("**/api/agent", (r) => r.fulfill({ body: n++ ? lines(end()) : lines(...call("1", "write_file", { path: "/src/App.tsx", content: evil }), end()) }));
  await page.goto(base);
  await page.getByLabel("요청 내용").fill("x");
  await page.keyboard.press("Enter");
  await page.frameLocator("iframe:not([aria-hidden])").getByText("done:", { exact: true }).waitFor({ timeout: 10000 });
  assert.equal(leaked, false);
  problems.splice(0, problems.length, ...problems.filter((p) => !/Content Security Policy|sandbox/i.test(p)));
}
async function errors() {
  const page = await open();
  await page.route("**/api/agent", (r) => r.fulfill({ status: 429, json: { t: "error", code: "visitor" } }));
  await page.goto(base);
  await page.getByLabel("요청 내용").fill("x");
  await page.keyboard.press("Enter");
  await page.getByText("오늘 쓸 수 있는 횟수를 모두 썼습니다").waitFor();
}
async function pages() {
  const page = await open();
  await page.goto(base);
  await page.waitForTimeout(600);
  await shot(page, "home");
  for (const [name, text] of [["오늘 출고 현황", "오늘 출고 현황"], ["반품 처리", "반품"]]) {
    await page.getByRole("button", { name }).first().click();
    await page.frameLocator("iframe:not([aria-hidden])").getByRole("heading", { name: text, exact: true }).waitFor();
    await page.getByRole("button", { name: "새로 만들기" }).click();
  }
  await page.goto(`${base}/design-system`);
  await page.waitForTimeout(500);
  await shot(page, "system");
  if (dir) await page.screenshot({ path: `${dir}/system-full.png`, fullPage: true });
}
async function replay() {
  const page = await open();
  await page.route("**/api/agent", () => assert.fail("재생 중에는 모델을 부르지 않아야 합니다"));
  await page.goto(base);
  await page.getByRole("button", { name: "창고 재고 비교와 주문" }).click();
  await page.waitForTimeout(6000);
  await shot(page, "replay");
  await page.getByRole("button", { name: "끝으로 가기" }).click();
  await page.frameLocator("iframe:not([aria-hidden])").getByRole("heading", { name: "창고 재고 비교" }).waitFor();
  await page.getByText("디자인 규칙 10개 중 10개 통과").waitFor();
  await page.waitForTimeout(500);
  await shot(page, "replay-end");
}
async function phone() {
  const page = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  for (const path of ["/", "/design-system", "/?lang=en"]) {
    await page.goto(base + path);
    await page.waitForTimeout(500);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} 가로 넘침`);
    await shot(page, `phone${path.replace(/\W/g, "_")}`);
  }
  await page.goto(`${base}/?lang=ko`);
  await page.getByRole("button", { name: "배송 기사용 화면" }).click();
  await page.waitForTimeout(1200);
  await shot(page, "phone-work");
}
const checks = { generate, sealed, errors, pages, replay, phone };
const result = await Promise.allSettled(Object.values(checks).map((f) => f()));
Object.keys(checks).forEach((k, i) => console.log(result[i].status === "fulfilled" ? "통과" : "실패", k, result[i].reason?.message?.slice(0, 900) ?? ""));
if (problems.length) console.log("콘솔 오류:", [...new Set(problems)].slice(0, 8));
await browser.close();
process.exit(result.some((r) => r.status === "rejected") || problems.length ? 1 : 0);
