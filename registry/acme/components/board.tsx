import type { ReactNode } from "react";
import { cx, say } from "@/lib/cx";
import { Icon } from "./icon";

export type BoardLane = { id: string; title: string; cards: { id: string; content: ReactNode }[] };

/** 단계별로 카드를 나눠 봅니다. onMove를 주면 다음 단계로 옮기는 버튼이 생깁니다. */
export function Board({ label, lanes, onMove }: { label: string; lanes: BoardLane[]; onMove?: (cardId: string, toLane: string) => void }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="flex gap-3 overflow-x-auto pb-2">
      {lanes.map((l, i) => (
        <section key={l.id} aria-label={l.title} className="flex w-64 shrink-0 flex-col gap-2 rounded-panel bg-sunken p-3 lg:w-auto lg:min-w-52 lg:flex-1">
          <h3 className="flex items-center justify-between text-label font-bold">{l.title}<span className="text-ink-faint tabular-nums">{l.cards.length}</span></h3>
          {l.cards.map((c) => (
            <article key={c.id} className="rounded-edge border border-line bg-surface p-3 text-label">
              {c.content}
              {onMove && lanes[i + 1] && (
                <button type="button" onClick={() => onMove(c.id, lanes[i + 1].id)} className="mt-2 inline-flex min-h-6 items-center gap-1 text-caption font-semibold text-ink-soft hover:text-ink">
                  {say(`${lanes[i + 1].title}(으)로 옮기기`, `Move to ${lanes[i + 1].title}`)} <Icon name="arrow-right" size={12} />
                </button>
              )}
            </article>
          ))}
          {!l.cards.length && <p className="py-6 text-center text-caption text-ink-faint">{say("비어 있음", "Empty")}</p>}
        </section>
      ))}
    </div>
  );
}

export type Slot = { id: string; label: string; /** 0부터 1까지 */ fill: number; note?: string };

/** 창고 선반이나 좌석처럼 칸으로 나뉜 공간의 채움 정도. 진할수록 많이 찼습니다. */
export function SlotGrid({ label, slots, columns = 8, activeId, onSelect }: { label: string; slots: Slot[]; columns?: number; activeId?: string; onSelect?: (id: string) => void }) {
  return (
    <div>
      <div role="group" aria-label={label} className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {slots.map((s) => {
          const pct = Math.round(Math.max(0, Math.min(1, s.fill)) * 100);
          return (
            <button key={s.id} type="button" disabled={!onSelect} title={s.note} aria-label={`${s.label}, ${pct}% ${say("참", "full")}${s.note ? `, ${s.note}` : ""}`} aria-pressed={onSelect ? s.id === activeId : undefined} onClick={() => onSelect?.(s.id)}
              className={cx("relative h-12 min-w-0 overflow-hidden rounded-edge border text-caption font-semibold", s.id === activeId ? "border-ink ring-2 ring-brand" : "border-line", pct >= 60 ? "text-surface" : "text-ink")}
              style={{ background: `color-mix(in oklab, var(--av-ink) ${pct >= 60 ? 55 + (pct - 60) : pct * 0.45}%, var(--av-surface))` }}>
              <span className="block truncate px-1">{s.label}</span>
              <span className="block font-normal tabular-nums">{pct}%</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 flex items-center gap-2 text-caption text-ink-faint">{say("비어 있음", "Empty")}<span aria-hidden className="h-2 w-24 rounded-edge" style={{ background: "linear-gradient(90deg, var(--av-surface), var(--av-ink))" }} />가득 참</p>
    </div>
  );
}
