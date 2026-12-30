import { cx, say } from "@/lib/cx";
import { Icon } from "./icon";
import { Sparkline } from "./sparkline";

export type StatProps = {
  label: string;
  value: string | number;
  unit?: string;
  /** 이전 기간과 비교한 변화. good으로 좋은 변화인지 직접 정합니다. */
  change?: { text: string; direction: "up" | "down" | "flat"; good?: boolean };
  note?: string;
  trend?: number[];
};

export function Stat({ label, value, unit, change, note, trend }: StatProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-panel border border-line bg-surface p-5">
      <p className="text-label font-semibold text-ink-soft">{label}</p>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-figure font-bold tabular-nums">
          {typeof value === "number" ? value.toLocaleString("ko-KR") : value}
          {unit && <span className="ml-1 text-body font-semibold text-ink-faint">{unit}</span>}
        </p>
        {trend && <Sparkline values={trend} label={say(`${label} 추이`, `${label} trend`)} width={72} height={28} />}
      </div>
      {(change || note) && (
        <p className="flex flex-wrap items-center gap-x-2 text-label text-ink-faint">
          {change && (
            <span className={cx("inline-flex items-center gap-0.5 font-semibold", change.good === undefined ? "text-ink-soft" : change.good ? "text-ok" : "text-stop")}>
              <Icon name={change.direction === "up" ? "arrow-up" : change.direction === "down" ? "arrow-down" : "minus"} size={14} />
              {change.text}
            </span>
          )}
          {note}
        </p>
      )}
    </div>
  );
}
