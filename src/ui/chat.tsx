"use client";
import { useEffect, useRef } from "react";
import { Icon, type IconName } from "@/components/acme";
import { cx } from "@/lib/cx";
import type { Key, T } from "~/lib/i18n";
import { partial, type Item, type State } from "~/lib/use-agent";
import { useSettings } from "./settings";

const look: Record<string, { key: Key; icon: IconName }> = {
  get_component_docs: { key: "docs", icon: "crate" },
  list_files: { key: "list", icon: "file" },
  read_file: { key: "read", icon: "file" },
  write_file: { key: "write", icon: "edit" },
  edit_file: { key: "edit", icon: "edit" },
  check_preview: { key: "check", icon: "scan" },
};

type Step = Extract<Item, { kind: "tool" }> & { times?: number };

function Tool({ item, t }: { item: Step; t: T }) {
  const { key, icon } = look[item.name] ?? { key: "check", icon: "gear" };
  const target = item.target || partial(item.args, "path").replace(/^\/?src\//, "");
  const check = item.name === "check_preview" && item.state === "ok";
  const problem = item.state === "fail" || (check && !!item.issues);
  return (
    <li className="relative flex gap-3 pb-3 last:pb-0 [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:top-6 [&:not(:last-child)]:before:bottom-0 [&:not(:last-child)]:before:left-3 [&:not(:last-child)]:before:w-px [&:not(:last-child)]:before:bg-line-strong">
      <span className={cx("grid size-6 shrink-0 place-items-center rounded-edge", item.state === "run" ? "bg-brand text-on-brand" : problem ? "bg-warn-soft text-warn" : "bg-sunken text-ink-soft")}>
        <Icon name={icon} size={14} />
      </span>
      <div className="min-w-0 pt-0.5 text-label">
        <span className={cx("font-semibold", item.state === "run" && "caret")}>{t(key)}{item.state === "run" && " "}</span>
        {check && <span className={cx("ml-2 font-semibold", problem ? "text-warn" : "text-ok")}>{problem ? t("issues", { n: item.issues! }) : t("clean")}</span>}
        {item.state === "fail" && <span className="ml-2 text-warn">{t("failed")}</span>}
        {item.times && <span className="ml-2 text-ink-faint">{t("times", { n: item.times })}</span>}
        {target && <span className="block text-ink-faint">{target}</span>}
      </div>
    </li>
  );
}

export function Chat({ state }: { state: State }) {
  const { t } = useSettings();
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  useEffect(() => { if (stick.current && box.current) box.current.scrollTop = box.current.scrollHeight; }, [state]);

  /* 이어지는 도구 사용은 한 묶음으로 보여 줍니다. */
  const groups: (Exclude<Item, { kind: "tool" }> | Step[])[] = [];
  for (const i of state.items) {
    const last = groups.at(-1);
    if (i.kind === "tool") {
      const prev = Array.isArray(last) ? last.at(-1) : undefined;
      if (prev && i.state === "ok" && prev.state === "ok" && i.name !== "check_preview" && prev.name === i.name && prev.target === i.target) { (last as Step[]).splice(-1, 1, { ...i, times: (prev.times ?? 1) + 1 }); continue; }
      if (Array.isArray(last)) last.push(i); else groups.push([i]); } else groups.push(i);
  }
  return (
    <div ref={box} onScroll={(e) => { const b = e.currentTarget; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 60; }} className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5" role="log" aria-label={t("chat")}>
      {groups.map((g, n) => {
        if (Array.isArray(g)) return <ol key={n}>{g.map((i) => <Tool key={i.id} item={i} t={t} />)}</ol>;
        if (g.kind === "user") return (
          <div key={n} className="ml-6 self-end rounded-panel bg-ink px-4 py-3 text-body text-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {g.image && <img src={g.image} alt={t("attached")} className="mb-2 max-h-40 rounded-edge" />}
            <p className="whitespace-pre-wrap">{g.text}</p>
          </div>
        );
        if (g.kind === "text") return <p key={n} className="text-body whitespace-pre-wrap">{g.text.replace(/\*\*/g, "")}</p>;
        if (g.kind === "opened") return <p key={n} className="text-body text-ink-soft">{t("fromTemplate", { n: g.title })}</p>;
        const stopped = g.kind === "stopped";
        return <p key={n} role={stopped ? "status" : "alert"} className={cx("flex gap-2 rounded-panel px-4 py-3 text-label", stopped ? "bg-sunken text-ink-soft" : "bg-warn-soft text-warn")}><Icon name={stopped ? "info" : "warning"} size={16} className="mt-0.5" />{t(g.kind === "stopped" ? "stopped" : `e_${g.code}`)}</p>;
      })}
      {state.running && state.thinking && <p className="caret text-label text-ink-faint">{state.wait ? t("busyWait", { n: state.wait }) : t("thinking")} </p>}
      <div ref={end} />
    </div>
  );
}
