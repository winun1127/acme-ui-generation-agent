"use client";
import { useState } from "react";
import { Icon, iconNames } from "@/components/acme";
import { cx } from "@/lib/cx";
import { catalog, groups, type Group, type Text } from "#registry/catalog.ts";
import { demos } from "~/generated/demos";
import registry from "~/generated/registry.json";
import { rules } from "~/lib/design-check";
import { Source } from "./code";
import { Header, useSettings } from "./settings";

const colors: { title: Text; items: [string, string, Text][] }[] = [
  { title: { ko: "면", en: "Surfaces" }, items: [["canvas", "bg-canvas", { ko: "화면 바닥", en: "Page" }], ["surface", "bg-surface", { ko: "판", en: "Panel" }], ["sunken", "bg-sunken", { ko: "들어간 면", en: "Recessed" }], ["rail", "bg-rail", { ko: "메뉴 레일", en: "Menu rail" }]] },
  { title: { ko: "강조", en: "Emphasis" }, items: [["brand", "bg-brand", { ko: "가장 중요한 동작", en: "Primary action" }], ["brand-soft", "bg-brand-soft", { ko: "고른 항목", en: "Selected item" }], ["ink", "bg-ink", { ko: "글자, 켜진 상태", en: "Text, on state" }], ["ink-soft", "bg-ink-soft", { ko: "보조 글자", en: "Secondary text" }]] },
  { title: { ko: "상태", en: "Status" }, items: [["ok", "bg-ok", { ko: "정상, 완료", en: "Fine, done" }], ["warn", "bg-warn", { ko: "살펴볼 것", en: "Needs a look" }], ["stop", "bg-stop", { ko: "멈춤, 위험", en: "Stopped, danger" }], ["info", "bg-info", { ko: "진행 중", en: "In progress" }]] },
  { title: { ko: "차트", en: "Charts" }, items: [["series-1", "bg-series-1", { ko: "첫째", en: "First" }], ["series-2", "bg-series-2", { ko: "둘째", en: "Second" }], ["series-3", "bg-series-3", { ko: "셋째", en: "Third" }], ["series-4", "bg-series-4", { ko: "넷째", en: "Fourth" }]] },
];
const type: [string, string, Text][] = [
  ["text-figure", "text-figure font-bold", { ko: "1,284건", en: "1,284" }],
  ["text-heading", "text-heading font-bold", { ko: "오늘 출고 현황", en: "Today's shipments" }],
  ["text-title", "text-title font-bold", { ko: "마감이 가까운 주문", en: "Orders due soon" }],
  ["text-body", "text-body", { ko: "북쪽 창고 포장이 늦어지고 있습니다", en: "Packing is running late" }],
  ["text-label", "text-label", { ko: "주문 번호, 받는 곳", en: "Order number, recipient" }],
  ["text-caption", "text-caption", { ko: "10분 전 기준", en: "As of 10 minutes ago" }],
];

function Example({ demo, lang }: { demo: string; lang: "ko" | "en" }) {
  const [code, setCode] = useState(false);
  const Demo = demos[demo];
  const framed = demo.endsWith("-shell");
  return (
    <div className="overflow-hidden rounded-panel border border-line">
      <div className="bg-canvas">
        {/* 화면 틀은 크기를 가둔 상자 안에서 보여 줍니다. */}
        {framed ? <div className="h-96 overflow-hidden [transform:translateZ(0)] [&>*]:!min-h-full [&_aside]:!h-96">{<Demo />}</div> : <div className="p-5 sm:p-6"><Demo /></div>}
      </div>
      <button type="button" aria-expanded={code} onClick={() => setCode(!code)} className="flex h-10 w-full items-center gap-2 border-t border-line bg-surface px-4 text-label font-semibold text-ink-soft -outline-offset-2 hover:text-ink">
        <Icon name="code" size={16} />{code ? (lang === "ko" ? "코드 닫기" : "Hide code") : (lang === "ko" ? "코드 보기" : "Show code")}
      </button>
      {code && <div className="h-80 border-t border-line"><Source code={(registry.demos as Record<string, string>)[demo]} /></div>}
    </div>
  );
}

export function SystemPage() {
  const { lang, t } = useSettings();
  const k = (ko: string, en: string) => (lang === "ko" ? ko : en);
  const order = Object.keys(groups) as Group[];
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-12 px-4 py-10 sm:px-6">
        <nav aria-label={t("system")} className="sticky top-6 hidden h-[calc(100dvh-3rem)] w-44 shrink-0 overflow-y-auto text-label lg:block">
          {[["foundation", k("바탕", "Foundation")], ["icons", k("아이콘", "Icons")], ["rules", k("자동 검사 규칙", "Automated rules")]].map(([id, label]) => <a key={id} href={`#${id}`} className="block py-1 font-semibold hover:underline">{label}</a>)}
          {order.map((g) => (
            <div key={g} className="pt-4">
              <p className="pb-1 text-caption text-ink-faint">{groups[g][lang]}</p>
              {catalog.filter((c) => c.group === g).map((c) => <a key={c.demo} href={`#${c.demo}`} className="block truncate py-0.75 text-ink-soft hover:text-ink hover:underline">{c.exports.join(", ")}</a>)}
            </div>
          ))}
        </nav>
        <main className="flex min-w-0 flex-1 flex-col gap-14">
          <header className="flex flex-col gap-3">
            <h1 className="text-[clamp(1.875rem,4vw,2.75rem)] leading-tight font-extrabold tracking-[-0.03em]">Anvil</h1>
            <p className="max-w-2xl text-title text-ink-soft">{k("가상 기업 acme의 디자인 시스템입니다. 무거운 물건을 만들고 나르는 회사답게 각진 모서리, 화물표 모양의 상태 표시, 눈에 띄는 노란색 하나로 이루어져 있습니다. Agent는 이 문서와 같은 원본을 읽고 화면을 만듭니다.", "The design system of acme, a fictional company that makes and ships heavy goods: square corners, freight-tag status labels and a single loud yellow. The agent reads the same source as this page.")}</p>
          </header>

          <section id="foundation" className="flex scroll-mt-6 flex-col gap-8">
            <h2 className="text-heading font-bold">{k("바탕", "Foundation")}</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {colors.map((c) => (
                <div key={c.title.en}>
                  <h3 className="mb-2 text-label font-semibold">{c.title[lang]}</h3>
                  <ul className="grid grid-cols-4 gap-2">
                    {c.items.map(([name, cls, use]) => <li key={name} className="min-w-0 text-caption"><span className={cx("mb-1.5 block h-14 rounded-edge border border-line", cls)} /><b className="block truncate font-mono">{name}</b><span className="text-ink-faint">{use[lang]}</span></li>)}
                  </ul>
                </div>
              ))}
            </div>
            <ul className="rounded-panel border border-line bg-surface px-5">
              {type.map(([name, cls, text]) => <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-3 last:border-b-0"><span className={cls}>{text[lang]}</span><code className="font-mono text-caption text-ink-faint">{name}</code></li>)}
            </ul>
          </section>

          <section id="icons" className="scroll-mt-6">
            <h2 className="mb-4 text-heading font-bold">{k("아이콘", "Icons")}</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-px overflow-hidden rounded-panel border border-line bg-line">
              {iconNames.map((n) => <li key={n} className="flex flex-col items-center gap-2 bg-surface px-1 py-4 text-center"><Icon name={n} size={24} /><code className="max-w-full truncate font-mono text-caption text-ink-faint">{n}</code></li>)}
            </ul>
          </section>

          <section id="rules" className="scroll-mt-6">
            <h2 className="text-heading font-bold">{k("자동 검사 규칙", "Automated rules")}</h2>
            <p className="mb-4 text-body text-ink-soft">{k("Agent는 화면을 만든 뒤 스스로 이 검사를 돌리고, 걸린 곳을 고칩니다.", "After building a screen the agent runs these checks and fixes what they catch.")}</p>
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {rules.map((r) => <li key={r.id} className="flex items-center gap-3 border-b border-line py-2.5 text-body"><Icon name="check" size={16} className="text-ok" />{r[lang]}</li>)}
            </ol>
          </section>

          {order.map((g) => (
            <section key={g} className="flex flex-col gap-10">
              <h2 className="text-heading font-bold">{groups[g][lang]}</h2>
              {catalog.filter((c) => c.group === g).map((c) => (
                <article key={c.demo} id={c.demo} className="scroll-mt-6">
                  <h3 className="text-title font-bold">{c.exports.join(", ")}</h3>
                  <p className="text-body text-ink-soft">{c.summary[lang]}</p>
                  {c.rules.length > 0 && <ul className="mt-2 flex flex-col gap-1 text-label text-ink-soft">{c.rules.map((r) => <li key={r.en} className="flex gap-2"><span aria-hidden className="mt-2 size-1.5 shrink-0 bg-brand" />{r[lang]}</li>)}</ul>}
                  <div className="mt-4"><Example demo={c.demo} lang={lang} /></div>
                </article>
              ))}
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
