import type { ReactNode } from "react";
import { cx, say } from "@/lib/cx";
import { Icon, type IconName } from "./icon";
import type { Status } from "./tag";

const tone: Record<Status, { box: string; icon: IconName }> = {
  ok: { box: "bg-ok-soft text-ok", icon: "check" },
  warn: { box: "bg-warn-soft text-warn", icon: "warning" },
  stop: { box: "bg-stop-soft text-stop", icon: "warning" },
  info: { box: "bg-info-soft text-info", icon: "info" },
  idle: { box: "bg-sunken text-ink-soft", icon: "info" },
};

export function Notice({ status = "info", title, children, action }: { status?: Status; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div role={status === "stop" ? "alert" : "status"} className={cx("flex flex-wrap items-center gap-3 rounded-panel px-4 py-3", tone[status].box)}>
      <Icon name={tone[status].icon} />
      <div className="min-w-0 flex-1">
        <p className="text-body font-bold">{title}</p>
        {children && <div className="text-label text-ink-soft">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ icon = "box", title, children, action }: { icon?: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Icon name={icon} size={32} className="text-ink-faint" />
      <p className="text-body font-bold">{title}</p>
      {children && <p className="max-w-sm text-label text-ink-faint">{children}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div role="status" aria-label={say("불러오는 중", "Loading")} className="flex flex-col gap-3">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="h-4 animate-[av-pulse_1.6s_ease-in-out_infinite] rounded-edge bg-sunken" style={{ width: `${100 - ((i * 17) % 40)}%` }} />
      ))}
    </div>
  );
}

const fill: Record<Status, string> = { ok: "bg-ok", warn: "bg-warn", stop: "bg-stop", info: "bg-info", idle: "bg-ink" };

export function Meter({ label, value, max = 100, status = "idle", text }: { label: string; value: number; max?: number; status?: Status; text?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 text-label">
        <span className="font-semibold">{label}</span>
        <span className="text-ink-soft tabular-nums">{text ?? `${Math.round(pct)}%`}</span>
      </div>
      <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-2 overflow-hidden rounded-edge bg-sunken">
        <div className={cx("h-full", fill[status])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
