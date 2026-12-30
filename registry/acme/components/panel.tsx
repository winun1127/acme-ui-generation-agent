import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type PanelProps = { title?: string; note?: string; actions?: ReactNode; footer?: ReactNode; flush?: boolean; className?: string; children?: ReactNode };

/** 내용을 담는 기본 판. flush면 안쪽 여백을 없애 표를 가장자리까지 붙입니다. */
export function Panel({ title, note, actions, footer, flush, className, children }: PanelProps) {
  return (
    <section className={cx("flex min-w-0 flex-col rounded-panel border border-line bg-surface", className)} aria-label={title}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-4 pb-3">
          <div className="min-w-0">
            {title && <h2 className="text-title font-bold">{title}</h2>}
            {note && <p className="text-label text-ink-faint">{note}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cx("min-w-0 flex-1", !flush && "px-5 pb-5", !flush && !title && !actions && "pt-5")}>{children}</div>
      {footer && <footer className="border-t border-line px-5 py-3 text-label text-ink-soft">{footer}</footer>}
    </section>
  );
}

const cols = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 xl:grid-cols-4" };

/** 같은 너비의 칸. 좁은 화면에서는 한 줄로 접힙니다. */
export function Grid({ columns = 2, children, className }: { columns?: 1 | 2 | 3 | 4; children: ReactNode; className?: string }) {
  return <div className={cx("grid gap-4", cols[columns], className)}>{children}</div>;
}

/** 넓은 본문 2와 좁은 보조 1의 비율. 고르는 목록이 보조라면 sideFirst로 왼쪽에 둡니다. */
export function Split({ main, side, sideFirst }: { main: ReactNode; side: ReactNode; sideFirst?: boolean }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      {sideFirst && <div className="flex min-w-0 flex-col gap-4">{side}</div>}
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">{main}</div>
      {!sideFirst && <div className="flex min-w-0 flex-col gap-4">{side}</div>}
    </div>
  );
}
