import type { ReactNode } from "react";
import { cx, say } from "@/lib/cx";
import { Icon } from "./icon";
import type { Status } from "./tag";

const dot: Record<Status, string> = { ok: "bg-ok", warn: "bg-warn", stop: "bg-stop", info: "bg-info", idle: "bg-line-strong" };

export type TimelineItem = { time: string; title: string; body?: ReactNode; status?: Status };

export function Timeline({ items, label = say("이력", "History") }: { items: TimelineItem[]; label?: string }) {
  return (
    <ol aria-label={label} className="flex flex-col">
      {items.map((it, i) => (
        <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
          {i < items.length - 1 && <span aria-hidden className="absolute top-3 bottom-0 left-1.25 w-px bg-line-strong" />}
          <span aria-hidden className={cx("relative mt-1.5 size-2.75 shrink-0 rounded-edge", dot[it.status ?? "idle"])} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-body font-semibold">{it.title}</p>
              <time className="text-label text-ink-faint tabular-nums">{it.time}</time>
            </div>
            {it.body && <div className="text-label text-ink-soft">{it.body}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** 순서가 정해진 단계. current는 0부터 셉니다. */
export function Steps({ steps, current, label = say("진행 단계", "Progress") }: { steps: string[]; current: number; label?: string }) {
  return (
    <ol aria-label={label} className="flex gap-1">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined} className="min-w-0 flex-1">
          <span className={cx("mb-2 block h-1.5 rounded-edge", i < current ? "bg-ink" : i === current ? "bg-brand" : "bg-sunken")} />
          <span className={cx("flex items-center gap-1 text-label", i === current ? "font-bold" : i < current ? "text-ink-soft" : "text-ink-faint")}>
            {i < current && <Icon name="check" size={14} label={say("완료", "Done")} />}
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** 이름과 값을 짝지어 보여 줍니다. */
export function Facts({ items, columns = 1 }: { items: { label: string; value: ReactNode }[]; columns?: 1 | 2 | 3 }) {
  return (
    <dl className={cx("grid gap-x-6", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-3")}>
      {items.map((it) => (
        <div key={it.label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-label">
          <dt className="shrink-0 text-ink-faint">{it.label}</dt>
          <dd className="min-w-0 text-right font-semibold">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
