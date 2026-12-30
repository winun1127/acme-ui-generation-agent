import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type PickItem = { id: string; title: string; note?: string; /** 오른쪽 끝에 붙는 Tag, Count, 시간 등 */ end?: ReactNode; unread?: boolean };

/** 하나를 고르면 옆에 내용이 나오는 목록. 문의함, 대화 목록, 설정 항목에 씁니다. 테두리가 없으니 flush를 켠 Panel에 담습니다. */
export function PickList({ label, items, activeId, onSelect, empty }: { label: string; items: PickItem[]; activeId?: string; onSelect: (id: string) => void; empty?: string }) {
  if (!items.length && empty) return <p className="px-5 py-8 text-center text-label text-ink-faint">{empty}</p>;
  return (
    <ul aria-label={label} className="border-t border-line">
      {items.map((i) => (
        <li key={i.id} className="border-b border-line last:border-b-0">
          <button type="button" aria-current={i.id === activeId || undefined} onClick={() => onSelect(i.id)}
            className={cx("flex w-full items-start gap-3 border-l-4 py-3 pr-5 pl-4 text-left -outline-offset-2", i.id === activeId ? "border-l-brand bg-brand-soft" : "border-l-transparent hover:bg-sunken")}>
            <span className="min-w-0 flex-1">
              <span className={cx("block truncate text-body", i.unread ? "font-bold" : "font-medium")}>{i.title}</span>
              {i.note && <span className="block truncate text-label text-ink-soft">{i.note}</span>}
            </span>
            {i.end && <span className="shrink-0 pt-0.5 text-caption text-ink-faint">{i.end}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
