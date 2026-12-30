import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type Status = "ok" | "warn" | "stop" | "info" | "idle";

const look: Record<Status, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  stop: "bg-stop-soft text-stop",
  info: "bg-info-soft text-info",
  idle: "bg-sunken text-ink-soft",
};

/** 화물표 모양의 상태 표시. 왼쪽 모서리를 자르고 끈 구멍을 뚫었습니다. */
export function Tag({ status = "idle", children }: { status?: Status; children: ReactNode }) {
  return (
    <span className={cx("inline-flex h-6 items-center gap-1.5 pr-2 pl-2.5 text-caption font-semibold whitespace-nowrap", look[status])}
      style={{ clipPath: "polygon(7px 0, 100% 0, 100% 100%, 7px 100%, 0 calc(100% - 7px), 0 7px)" }}>
      <span className="size-1.5 rounded-pill bg-current" aria-hidden />
      {children}
    </span>
  );
}

export function Count({ value, label }: { value: number; label?: string }) {
  return (
    <span className="inline-grid h-5 min-w-5 place-items-center rounded-edge bg-brand px-1 font-mono text-caption font-semibold text-on-brand">
      {value > 99 ? "99+" : value}
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
