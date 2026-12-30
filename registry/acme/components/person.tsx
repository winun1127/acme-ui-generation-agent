/** 이름의 첫 글자로 사람을 나타냅니다. */
export function Person({ name, role, size = "md" }: { name: string; role?: string; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <span aria-hidden className={`grid shrink-0 place-items-center rounded-edge bg-brand-soft font-bold text-ink ${size === "sm" ? "size-6 text-caption" : "size-9 text-label"}`}>{name.slice(0, 1)}</span>
      <span className="min-w-0 text-left">
        <span className="block truncate text-label font-semibold">{name}</span>
        {role && <span className="block truncate text-caption text-ink-faint">{role}</span>}
      </span>
    </span>
  );
}
