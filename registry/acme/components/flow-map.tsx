import { cx } from "@/lib/cx";
import type { Status } from "./tag";

export type FlowNode = { id: string; title: string; note?: string; status?: Status; /** 왼쪽부터 0 */ col: number; /** 위부터 0. 0.5처럼 사이에 둘 수도 있습니다. */ row: number };
export type FlowEdge = { from: string; to: string; blocked?: boolean };

const W = 148, H = 68, GX = 46, GY = 28;
const strip: Record<Status, string> = { ok: "bg-ok", warn: "bg-warn", stop: "bg-stop", info: "bg-info", idle: "bg-line-strong" };
const word: Record<Status, string> = { ok: "정상", warn: "주의", stop: "멈춤", info: "진행", idle: "대기" };

/** 공정이나 업무가 갈라지고 합쳐지는 흐름. 막힌 구간은 점선으로 그립니다. */
export function FlowMap({ label, nodes, edges, activeId, onSelect }: { label: string; nodes: FlowNode[]; edges: FlowEdge[]; activeId?: string; onSelect?: (id: string) => void }) {
  const width = (Math.max(...nodes.map((n) => n.col), 0) + 1) * (W + GX) - GX;
  const height = (Math.max(...nodes.map((n) => n.row), 0) + 1) * (H + GY) - GY;
  const pos = (n: FlowNode) => ({ x: n.col * (W + GX), y: n.row * (H + GY) });
  const by = new Map(nodes.map((n) => [n.id, n]));
  return (
    <div className="overflow-x-auto p-1" role="region" aria-label={label} tabIndex={0}>
      <div className="relative" style={{ width, height }}>
        <svg width={width} height={height} className="absolute inset-0" aria-hidden>
          {edges.map((e) => {
            const f = by.get(e.from), t = by.get(e.to);
            if (!f || !t) return null;
            const a = pos(f), b = pos(t);
            const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2, mid = x2 - GX / 2;
            const c = e.blocked ? "var(--av-stop)" : "var(--av-line-strong)";
            return (
              <g key={`${e.from}-${e.to}`}>
                <path d={`M${x1},${y1}H${mid}V${y2}H${x2 - 7}`} fill="none" stroke={c} strokeWidth={2} strokeDasharray={e.blocked ? "5 4" : undefined} />
                <path d={`M${x2 - 8},${y2 - 5}L${x2},${y2}L${x2 - 8},${y2 + 5}Z`} fill={c} />
              </g>
            );
          })}
        </svg>
        {nodes.map((n) => {
          const p = pos(n), s = n.status ?? "idle";
          return (
            <button key={n.id} type="button" aria-pressed={onSelect ? n.id === activeId : undefined} disabled={!onSelect} onClick={() => onSelect?.(n.id)}
              className={cx("absolute flex overflow-hidden rounded-edge border bg-surface text-left", n.id === activeId ? "border-ink ring-2 ring-brand" : "border-line-strong", onSelect && "hover:bg-canvas")}
              style={{ left: p.x, top: p.y, width: W, height: H }}>
              <span aria-hidden className={cx("w-1.5 shrink-0", strip[s])} />
              <span className="flex min-w-0 flex-col justify-center px-3">
                <b className="truncate text-label">{n.title}</b>
                <span className="truncate text-caption text-ink-soft">{word[s]}{n.note && `, ${n.note}`}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
