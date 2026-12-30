import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx, say } from "@/lib/cx";
import { Icon, type IconName } from "./icon";
import { IconButton } from "./button";
import { Count } from "./tag";

export type NavItem = { id: string; label: string; icon: IconName; count?: number };

export type AppShellProps = {
  product: string;
  nav: NavItem[];
  current: string;
  onNavigate?: (id: string) => void;
  /** 위쪽 막대 오른쪽에 놓을 것. 검색, 알림, 사용자 등 */
  tools?: ReactNode;
  children: ReactNode;
};

/** 어두운 레일과 밝은 작업면으로 나뉜 업무 화면의 틀. 좁은 화면에서는 레일이 아래쪽 막대로 바뀝니다. */
export function AppShell({ product, nav, current, onNavigate, tools, children }: AppShellProps) {
  const [wide, setWide] = useState(true);
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink md:flex-row">
      <aside className={cx("fixed inset-x-0 bottom-0 z-20 bg-rail text-on-rail md:sticky md:top-0 md:flex md:h-dvh md:shrink-0 md:flex-col", wide ? "md:w-56" : "md:w-16")}>
        <div className="hidden h-16 items-center gap-2.5 px-4 md:flex">
          <span className="grid size-8 shrink-0 place-items-center rounded-edge bg-brand text-on-brand"><Icon name="anvil" /></span>
          {wide && <span className="truncate text-body font-bold">{product}</span>}
        </div>
        <nav aria-label={say("주 메뉴", "Main menu")} className="flex justify-around gap-1 p-1.5 md:flex-1 md:flex-col md:justify-start md:p-2">
          {nav.map((n) => {
            const on = n.id === current;
            return (
              <button key={n.id} type="button" title={n.label} aria-current={on ? "page" : undefined} onClick={() => onNavigate?.(n.id)}
                className={cx("flex min-w-0 flex-1 flex-col items-center gap-1 rounded-edge px-2 py-1.5 text-caption font-semibold transition-colors md:h-10 md:flex-none md:flex-row md:gap-3 md:px-3.5 md:text-label", on ? "bg-rail-raised text-brand" : "hover:bg-rail-raised")}>
                <Icon name={n.icon} />
                <span className={cx("max-w-full truncate", !wide && "md:sr-only")}>{n.label}</span>
                {n.count !== undefined && wide && !on && <span className="hidden md:ml-auto md:block"><Count value={n.count} label={say("건", "items")} /></span>}
              </button>
            );
          })}
        </nav>
        <button type="button" onClick={() => setWide(!wide)} className="hidden h-12 items-center gap-3 px-5.5 text-label hover:bg-rail-raised md:flex" aria-expanded={wide}>
          <Icon name={wide ? "chevron-left" : "chevron-right"} size={16} />
          <span className={wide ? undefined : "sr-only"}>{say("메뉴 접기", "Collapse menu")}</span>
        </button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        {tools && <div className="flex min-h-16 flex-wrap items-center justify-end gap-2 border-b border-line bg-surface px-4 py-2 md:px-6">{tools}</div>}
        <main className="flex min-w-0 flex-col gap-4 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, note, trail, actions }: { title: string; note?: string; trail?: string[]; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-1">
      <div className="min-w-0">
        {trail && (
          <nav aria-label={say("현재 위치", "Breadcrumb")} className="mb-1 flex flex-wrap items-center gap-1 text-label text-ink-faint">
            {trail.map((t, i) => <span key={t} className="inline-flex items-center gap-1">{i > 0 && <Icon name="chevron-right" size={12} />}{t}</span>)}
          </nav>
        )}
        <h1 className="text-heading font-bold">{title}</h1>
        {note && <p className="text-body text-ink-soft">{note}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export type TabItem = { id: string; label: string; count?: number; content: ReactNode };

export function Tabs({ label, items, initial }: { label: string; items: TabItem[]; initial?: string }) {
  const [on, setOn] = useState(initial ?? items[0]?.id);
  const base = useId();
  const move = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = items[(items.findIndex((t) => t.id === on) + step + items.length) % items.length];
    setOn(next.id);
    document.getElementById(`${base}-${next.id}`)?.focus();
  };
  return (
    <div className="min-w-0">
      <div role="tablist" aria-label={label} onKeyDown={move} className="flex overflow-x-auto border-b border-line">
        {items.map((t) => (
          <button key={t.id} id={`${base}-${t.id}`} role="tab" type="button" aria-selected={t.id === on} aria-controls={`${base}-${t.id}-panel`} tabIndex={t.id === on ? 0 : -1} onClick={() => setOn(t.id)}
            className={cx("inline-flex h-11 items-center gap-2 border-b-3 px-4 text-body font-semibold whitespace-nowrap -outline-offset-2", t.id === on ? "border-b-brand text-ink" : "border-b-transparent text-ink-faint hover:text-ink")}>
            {t.label}
            {t.count !== undefined && <span className="text-label text-ink-faint tabular-nums">{t.count}</span>}
          </button>
        ))}
      </div>
      {items.map((t) => t.id === on && <div key={t.id} role="tabpanel" id={`${base}-${t.id}-panel`} aria-labelledby={`${base}-${t.id}`} className="pt-4">{t.content}</div>)}
    </div>
  );
}

/** 휴대폰 화면의 틀. 위에는 제목, 아래에는 엄지로 누르는 주요 동작을 고정합니다. */
export function MobileShell({ title, note, onBack, tools, action, children }: { title: string; note?: string; onBack?: () => void; tools?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-10 flex min-h-16 items-center gap-2 bg-rail px-4 text-on-rail">
        {onBack && <IconButton icon="arrow-left" label={say("뒤로", "Back")} onClick={onBack} className="-ml-2 text-on-rail hover:bg-rail-raised" />}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-title font-bold">{title}</h1>
          {note && <p className="truncate text-caption">{note}</p>}
        </div>
        {tools}
      </header>
      <main className="flex flex-1 flex-col gap-3 p-4">{children}</main>
      {action && <div className="sticky bottom-0 border-t border-line bg-surface p-4">{action}</div>}
    </div>
  );
}
