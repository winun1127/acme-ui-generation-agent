import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cx, say } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

const box = "w-full rounded-edge border border-line-strong bg-surface text-body text-ink placeholder:text-ink-faint aria-invalid:border-stop disabled:bg-sunken disabled:opacity-60";

type Common = { label: string; hint?: string; error?: string; hideLabel?: boolean };

function Shell({ id, label, hint, error, hideLabel, required, className, children }: Common & { id: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-label font-semibold text-ink"}>
        {label}
        {required && <span className="ml-1 font-normal text-ink-faint">{say("(필수)", "(required)")}</span>}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={cx("flex items-center gap-1 text-caption", error ? "text-stop" : "text-ink-faint")}>
          {error && <Icon name="warning" size={14} />}
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & Common & { icon?: IconName; unit?: string };

export function TextField({ label, hint, error, hideLabel, icon, unit, className, id, ...rest }: TextFieldProps) {
  const auto = useId();
  const key = id ?? auto;
  return (
    <Shell id={key} label={label} hint={hint} error={error} hideLabel={hideLabel} required={rest.required} className={className}>
      <div className="relative">
        {icon && <Icon name={icon} size={16} className="pointer-events-none absolute top-3 left-3 text-ink-faint" />}
        <input id={key} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${key}-note` : undefined} className={cx(box, "h-10", icon ? "pl-9" : "pl-3", unit ? "pr-12" : "pr-3")} {...rest} />
        {unit && <span className="pointer-events-none absolute top-2.5 right-3 text-label text-ink-faint">{unit}</span>}
      </div>
    </Shell>
  );
}

export type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & Common;

export function TextArea({ label, hint, error, hideLabel, className, id, rows = 4, ...rest }: TextAreaProps) {
  const auto = useId();
  const key = id ?? auto;
  return (
    <Shell id={key} label={label} hint={hint} error={error} hideLabel={hideLabel} required={rest.required} className={className}>
      <textarea id={key} rows={rows} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${key}-note` : undefined} className={cx(box, "resize-y px-3 py-2")} {...rest} />
    </Shell>
  );
}

export type Option = { value: string; label: string };
export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & Common & { options: (Option | string)[] };

export function Select({ label, hint, error, hideLabel, options, className, id, ...rest }: SelectProps) {
  const auto = useId();
  const key = id ?? auto;
  return (
    <Shell id={key} label={label} hint={hint} error={error} hideLabel={hideLabel} required={rest.required} className={className}>
      <div className="relative">
        <select id={key} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${key}-note` : undefined} className={cx(box, "h-10 appearance-none pr-9 pl-3")} {...rest}>
          {options.map((o) => {
            const it = typeof o === "string" ? { value: o, label: o } : o;
            return <option key={it.value} value={it.value}>{it.label}</option>;
          })}
        </select>
        <Icon name="chevron-down" size={16} className="pointer-events-none absolute top-3 right-3 text-ink-faint" />
      </div>
    </Shell>
  );
}
