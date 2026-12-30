import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

const tones = {
  brand: "bg-brand text-on-brand hover:bg-brand-press",
  solid: "bg-ink text-surface hover:bg-ink-soft",
  outline: "border border-line-strong bg-surface text-ink hover:bg-sunken",
  quiet: "text-ink-soft hover:bg-sunken hover:text-ink",
  stop: "border border-stop bg-surface text-stop hover:bg-stop-soft",
};
const sizes = {
  sm: "h-8 px-3 text-label gap-1.5",
  md: "h-10 px-4 text-label gap-2",
  lg: "h-12 px-5 text-body gap-2",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: keyof typeof tones;
  size?: keyof typeof sizes;
  icon?: IconName;
  iconEnd?: IconName;
  busy?: boolean;
  /** 부모 너비를 꽉 채웁니다. */
  block?: boolean;
};

export function Button({ tone = "outline", size = "md", icon, iconEnd, busy, block, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-edge font-semibold whitespace-nowrap transition-colors disabled:opacity-45",
        tones[tone], sizes[size], block && "w-full", className,
      )}
      {...rest}
    >
      {busy ? <span className="size-4 animate-[av-spin_0.8s_linear_infinite] rounded-pill border-2 border-current border-t-transparent" aria-hidden /> : icon && <Icon name={icon} size={16} />}
      {children}
      {iconEnd && <Icon name={iconEnd} size={16} />}
    </button>
  );
}

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  icon: IconName;
  /** 화면에는 보이지 않지만 보조기기가 읽는 이름입니다. 반드시 넣습니다. */
  label: string;
  tone?: keyof typeof tones;
  size?: "sm" | "md" | "lg";
};

export function IconButton({ icon, label, tone = "quiet", size = "md", className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        "inline-grid shrink-0 place-items-center rounded-edge transition-colors disabled:opacity-45",
        tones[tone], size === "sm" ? "size-8" : size === "lg" ? "size-12" : "size-10", className,
      )}
      {...rest}
    >
      <Icon name={icon} size={size === "sm" ? 16 : 20} />
    </button>
  );
}
