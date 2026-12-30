import { say } from "@/lib/cx";
import { useEffect, useRef, useState } from "react";

export type Series = { name: string; values: number[] };
const colors = ["var(--av-series-1)", "var(--av-series-2)", "var(--av-series-3)", "var(--av-series-4)", "var(--av-series-5)"];
const fmt = (n: number) => n.toLocaleString("ko-KR", { maximumFractionDigits: 1 });

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(560);
  useEffect(() => {
    if (!ref.current) return;
    const ob = new ResizeObserver(([e]) => setW(Math.max(220, Math.round(e.contentRect.width))));
    ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  return [ref, w] as const;
}

/** 눈금 상한을 1, 2, 2.5, 5의 배수로 올려 읽기 쉬운 값만 나오게 합니다. */
function ceiling(max: number) {
  const raw = (max || 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw * 0.999)!;
  return { step, top: step * Math.ceil((max || 1) / step - 0.001) };
}

function Legend({ names }: { names: string[] }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-label text-ink-soft">
      {names.map((n, i) => <li key={n} className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-edge" style={{ background: colors[i] }} />{n}</li>)}
    </ul>
  );
}

function Table({ label, labels, series, unit }: { label: string; labels: string[]; series: Series[]; unit: string }) {
  return (
    <table className="sr-only">
      <caption>{label}</caption>
      <thead><tr><th scope="col">{say("구분", "Item")}</th>{series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}</tr></thead>
      <tbody>{labels.map((l, i) => <tr key={i}><th scope="row">{l}</th>{series.map((s) => <td key={s.name}>{fmt(s.values[i] ?? 0)}{unit}</td>)}</tr>)}</tbody>
    </table>
  );
}

export type ChartProps = {
  /** 무엇을 그린 차트인지 보조기기에 알려 줍니다. */
  label: string;
  labels: string[];
  /** 최대 5개. 더 많으면 나머지를 '기타'로 묶습니다. */
  series: Series[];
  unit?: string;
  height?: number;
  target?: { value: number; label: string };
};

function Plot({ kind, label, labels, series, unit = "", height = 240, target }: ChartProps & { kind: "line" | "bar" }) {
  const [ref, w] = useWidth();
  const [at, setAt] = useState<number | null>(null);
  const shown = series.slice(0, 5);
  const { step, top } = ceiling(Math.max(...shown.flatMap((s) => s.values), target?.value ?? 0));
  const left = Math.max(32, fmt(top).length * 7.5 + 12), bottom = 26, head = 12;
  const iw = w - left - 8, ih = height - bottom - head;
  const n = Math.max(1, labels.length);
  const band = iw / n;
  const X = (i: number) => left + band * (i + 0.5);
  const Y = (v: number) => head + ih - (Math.max(0, v) / top) * ih;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const every = Math.max(1, Math.ceil((Math.max(...labels.map((l) => l.length), 1) * 11 + 10) / band));
  const bw = Math.min(24, (band * 0.7 - 2 * (shown.length - 1)) / shown.length);
  const group = bw * shown.length + 2 * (shown.length - 1);
  return (
    <figure ref={ref} className="min-w-0">
      {shown.length > 1 && <Legend names={shown.map((s) => s.name)} />}
      <div className="relative" onMouseLeave={() => setAt(null)}>
        <svg width={w} height={height} className="block max-w-full" aria-hidden
          onMouseMove={(e) => { const i = Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - left) / band); setAt(i >= 0 && i < n ? i : null); }}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={left} x2={w - 8} y1={Y(t)} y2={Y(t)} stroke="var(--av-line)" />
              <text x={left - 8} y={Y(t) + 4} textAnchor="end" fontSize={11} fill="var(--av-ink-faint)">{fmt(t)}</text>
            </g>
          ))}
          {labels.map((l, i) => i % every === 0 && <text key={i} x={X(i)} y={height - 8} textAnchor="middle" fontSize={11} fill="var(--av-ink-faint)">{l}</text>)}
          {at !== null && (kind === "line"
            ? <line x1={X(at)} x2={X(at)} y1={head} y2={head + ih} stroke="var(--av-line-strong)" />
            : <rect x={left + band * at} y={head} width={band} height={ih} fill="var(--av-sunken)" />)}
          {kind === "bar" && shown.map((s, k) => s.values.slice(0, n).map((v, i) => {
            const x = X(i) - group / 2 + k * (bw + 2), y = Y(v), h = head + ih - y, r = Math.min(3, h, bw / 2);
            return h > 0 && <path key={`${k}-${i}`} d={`M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${y + h}Z`} fill={colors[k]} />;
          }))}
          {kind === "line" && shown.map((s, k) => (
            <g key={s.name}>
              <polyline points={s.values.slice(0, n).map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke={colors[k]} strokeWidth={2} strokeLinejoin="round" />
              {s.values.slice(0, n).map((v, i) => (i === at || i === n - 1) && <circle key={i} cx={X(i)} cy={Y(v)} r={4} fill={colors[k]} stroke="var(--av-surface)" strokeWidth={2} />)}
            </g>
          ))}
          {target && (
            <g>
              <line x1={left} x2={w - 8} y1={Y(target.value)} y2={Y(target.value)} stroke="var(--av-ink)" strokeDasharray="5 4" />
              <text x={w - 8} y={Y(target.value) - 5} textAnchor="end" fontSize={11} fontWeight={600} fill="var(--av-ink)" stroke="var(--av-surface)" strokeWidth={4} paintOrder="stroke">{target.label}</text>
            </g>
          )}
        </svg>
        {at !== null && (
          <div className="pointer-events-none absolute top-2 z-10 min-w-28 rounded-edge bg-rail px-3 py-2 text-caption text-on-rail shadow-lift" style={X(at) > w / 2 ? { right: w - X(at) + 12 } : { left: X(at) + 12 }}>
            <p className="font-semibold">{labels[at]}</p>
            {shown.map((s, k) => <p key={s.name} className="flex items-center gap-1.5 tabular-nums"><span className="size-2 rounded-edge" style={{ background: colors[k] }} />{s.name}<b className="ml-auto pl-3">{fmt(s.values[at] ?? 0)}{unit}</b></p>)}
          </div>
        )}
      </div>
      <Table label={label} labels={labels} series={shown} unit={unit} />
    </figure>
  );
}

/** 시간에 따른 변화 */
export const LineChart = (p: ChartProps) => <Plot {...p} kind="line" />;
/** 항목끼리 크기 비교 */
export const BarChart = (p: ChartProps) => <Plot {...p} kind="bar" />;

/** 이름이 긴 항목의 순위 비교 */
export function RankBars({ label, items, unit = "" }: { label: string; items: { name: string; value: number }[]; unit?: string }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul aria-label={label} className="flex flex-col gap-3">
      {items.map((it) => (
        <li key={it.name} className="text-label">
          <div className="mb-1 flex justify-between gap-3"><span>{it.name}</span><b className="tabular-nums">{fmt(it.value)}{unit}</b></div>
          <div className="h-2.5"><div className="h-full rounded-edge bg-series-1" style={{ width: `${(it.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

/** 전체에서 차지하는 비율. 조각은 5개까지 */
export function ShareBar({ label, items, unit = "" }: { label: string; items: { name: string; value: number }[]; unit?: string }) {
  const shown = items.slice(0, 5);
  const sum = shown.reduce((a, b) => a + b.value, 0) || 1;
  return (
    <div role="group" aria-label={label}>
      <div className="flex h-6 gap-0.5" aria-hidden>{shown.map((it, i) => <span key={it.name} className="rounded-edge" style={{ flexGrow: it.value, background: colors[i] }} />)}</div>
      <ul className="mt-3 flex flex-col gap-2">
        {shown.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2 text-label">
            <span aria-hidden className="size-2.5 rounded-edge" style={{ background: colors[i] }} />{it.name}
            <span className="ml-auto text-ink-faint tabular-nums">{fmt(it.value)}{unit}</span>
            <b className="w-11 text-right tabular-nums">{Math.round((it.value / sum) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
