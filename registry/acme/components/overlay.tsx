import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx, say } from "@/lib/cx";
import { IconButton } from "./button";

export type OverlayProps = { open: boolean; onClose: () => void; title: string; note?: string; actions?: ReactNode; children?: ReactNode };

function Base({ open, onClose, title, note, actions, children, kind }: OverlayProps & { kind: "dialog" | "drawer" }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cx(
        "bg-surface p-0 text-ink shadow-lift backdrop:bg-scrim",
        kind === "dialog" ? "m-auto w-[min(32rem,calc(100vw-2rem))] rounded-panel open:animate-[av-rise_0.18s_ease-out]" : "my-0 mr-0 ml-auto h-dvh max-h-none w-[min(28rem,100vw)] open:animate-[av-slide_0.2s_ease-out]",
      )}>
      <div className={cx("flex flex-col", kind === "drawer" ? "h-full" : "max-h-[85dvh]")}>
        <header className="flex items-start justify-between gap-4 border-b border-line py-3 pr-3 pl-5">
          <div className="min-w-0 pt-1.5">
            <h2 id={id} className="text-title font-bold">{title}</h2>
            {note && <p className="text-label text-ink-faint">{note}</p>}
          </div>
          <IconButton icon="close" label={say("닫기", "Close")} onClick={onClose} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {actions && <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{actions}</footer>}
      </div>
    </dialog>
  );
}

/** 결정을 받아야 할 때 화면 가운데에 엽니다. */
export const Dialog = (p: OverlayProps) => <Base {...p} kind="dialog" />;
/** 목록을 보면서 한 건을 자세히 볼 때 오른쪽에서 엽니다. */
export const Drawer = (p: OverlayProps) => <Base {...p} kind="drawer" />;
