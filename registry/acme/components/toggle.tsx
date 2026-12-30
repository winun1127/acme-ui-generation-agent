import { useId, type InputHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string; hideLabel?: boolean };

export function Checkbox({ label, hideLabel, className, ...rest }: CheckboxProps) {
  return (
    <label className={cx("inline-flex min-h-6 items-center gap-2 text-body", rest.disabled && "opacity-45", className)}>
      <span className="relative inline-grid size-5 shrink-0 place-items-center">
        <input type="checkbox" className="peer size-5 appearance-none rounded-edge border border-line-strong bg-surface checked:border-ink checked:bg-ink" {...rest} />
        <Icon name="check" size={14} className="pointer-events-none absolute text-surface opacity-0 peer-checked:opacity-100" />
      </span>
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
    </label>
  );
}

export type SwitchProps = { label: string; note?: string; checked: boolean; onChange: (next: boolean) => void; disabled?: boolean; hideLabel?: boolean };

export function Switch({ label, note, checked, onChange, disabled, hideLabel }: SwitchProps) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <span className={hideLabel ? "sr-only" : "flex min-w-0 flex-col"}>
        <span id={id} className="text-body font-semibold">{label}</span>
        {note && <span className="text-label text-ink-faint">{note}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={id} disabled={disabled} onClick={() => onChange(!checked)}
        className={cx("relative h-6 w-11 shrink-0 rounded-edge border transition-colors disabled:opacity-45", checked ? "border-ink bg-ink" : "border-line-strong bg-sunken")}>
        <span className={cx("absolute top-0.5 left-0.5 size-4.5 rounded-edge transition-transform", checked ? "translate-x-5 bg-brand" : "bg-line-strong")} />
      </button>
    </div>
  );
}

export type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  onChange: (next: T) => void;
  options: { value: T; label: string; icon?: IconName }[];
  size?: "sm" | "md";
};

export function Segmented<T extends string>({ label, value, onChange, options, size = "md" }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-edge border border-line-strong bg-surface">
      {options.map((o, i) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={cx("inline-flex flex-1 items-center justify-center gap-1.5 text-label font-semibold whitespace-nowrap -outline-offset-2 transition-colors", size === "sm" ? "h-7.5 px-2.5" : "h-9.5 px-3.5", i > 0 && "border-l border-line-strong", o.value === value ? "bg-ink text-surface" : "text-ink-soft hover:bg-sunken")}>
          {o.icon && <Icon name={o.icon} size={16} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}
