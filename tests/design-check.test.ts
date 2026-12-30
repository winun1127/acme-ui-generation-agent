import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { checkDesign } from "../src/lib/design-check.ts";

const { icons } = JSON.parse(readFileSync("src/generated/registry.json", "utf8"));
const hit = (code: string) => [...new Set(checkDesign({ "/src/App.tsx": code }, icons).findings.map((f) => f.rule))];

test("준비된 예제와 템플릿은 모든 규칙을 지킨다", () => {
  for (const dir of ["templates", "registry/acme/demos"]) {
    for (const f of readdirSync(dir)) assert.deepEqual(checkDesign({ [`/${f}`]: readFileSync(`${dir}/${f}`, "utf8") }, icons).findings, [], f);
  }
});
test("규칙을 어긴 코드를 찾는다", () => {
  assert.deepEqual(hit(`<div className="bg-blue-500 p-2" />`), ["token-color"]);
  assert.deepEqual(hit(`<div className="hover:bg-white" />`), ["token-color"]);
  assert.deepEqual(hit(`<div style={{ color: "#ff0000" }} />`), ["token-color"]);
  assert.deepEqual(hit(`<p className="text-sm" />`), ["token-type"]);
  assert.deepEqual(hit(`<p className="rounded-xl shadow-md" />`), ["token-shape"]);
  assert.deepEqual(hit(`<button onClick={x}>확인</button>`), ["use-component"]);
  assert.deepEqual(hit(`import { Button, Accordion } from "@/components/acme";`), ["known-export"]);
  assert.deepEqual(hit(`<Button icon="rocket">발사</Button>`), ["known-icon"]);
  assert.deepEqual(hit(`<p>출고 🚚</p>`), ["no-emoji"]);
  assert.deepEqual(hit(`<Button onClick={() => go()} className="bg-stop">삭제</Button>`), ["no-restyle"]);
  assert.deepEqual(hit(`<img src="a.png" />`), ["image-alt"]);
});
test("정상 표현을 오탐하지 않는다", () => {
  assert.deepEqual(hit(`const a = { id: "#204811" }; <p className="text-label text-ink">#3</p>`), []);
  assert.deepEqual(hit(`import { DataTable, type Column } from "@/components/acme"; <Icon name="box" className="text-warn" />`), []);
  assert.deepEqual(hit(`<div className="border-line border-b w-[32rem]" />`), []);
});
