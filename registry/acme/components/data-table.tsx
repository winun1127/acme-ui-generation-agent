import { useMemo, useState, type ReactNode } from "react";
import { cx, say } from "@/lib/cx";
import { Icon } from "./icon";
import { Checkbox } from "./toggle";
import { Empty } from "./feedback";

export type Column<T> = {
  key: string;
  title: string;
  /** 숫자는 end로 맞춥니다. */
  align?: "start" | "end";
  sortable?: boolean;
  width?: string;
  render?: (row: T) => ReactNode;
};

export type DataTableProps<T> = {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  activeKey?: string;
  selected?: string[];
  onSelect?: (keys: string[]) => void;
  empty?: string;
  dense?: boolean;
};

export function DataTable<T>({ caption, columns, rows, rowKey, onRowClick, activeKey, selected, onSelect, empty = say("조건에 맞는 항목이 없습니다", "Nothing matches"), dense }: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const read = (r: T) => (r as Record<string, unknown>)[sort.key];
    return [...rows].sort((a, b) => {
      const x = read(a), y = read(b);
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "ko")) * sort.dir;
    });
  }, [rows, sort]);
  const keys = rows.map(rowKey);
  const all = !!selected && keys.length > 0 && keys.every((k) => selected.includes(k));
  if (!rows.length) return <Empty title={empty} />;
  const cell = dense ? "px-3 py-2" : "px-4 py-3";
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full border-collapse text-left text-label">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-y border-line bg-sunken text-ink-soft">
            {selected && onSelect && (
              <th scope="col" className={cx(cell, "w-10")}>
                <Checkbox label={say("모두 선택", "Select all")} hideLabel checked={all} onChange={() => onSelect(all ? [] : keys)} />
              </th>
            )}
            {columns.map((c) => {
              const on = sort?.key === c.key;
              return (
                <th key={c.key} scope="col" style={{ width: c.width }} aria-sort={on ? (sort.dir === 1 ? "ascending" : "descending") : undefined} className={cx(cell, "font-semibold whitespace-nowrap", c.align === "end" && "text-right")}>
                  {c.sortable ? (
                    <button type="button" className="inline-flex items-center gap-1 font-semibold hover:text-ink" onClick={() => setSort(on && sort.dir === -1 ? null : { key: c.key, dir: on ? -1 : 1 })}>
                      {c.title}
                      <Icon name={on && sort.dir === -1 ? "chevron-down" : "chevron-up"} size={12} className={on ? "text-ink" : "opacity-35"} />
                    </button>
                  ) : c.title}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => {
            const key = rowKey(row);
            return (
              <tr key={key} onClick={onRowClick && (() => onRowClick(row))}
                className={cx("border-b border-line last:border-b-0", onRowClick && "cursor-pointer hover:bg-canvas", key === activeKey && "bg-brand-soft")}>
                {selected && onSelect && (
                  <td className={cell} onClick={(e) => e.stopPropagation()}>
                    <Checkbox label={say(`${key} 선택`, `Select ${key}`)} hideLabel checked={selected.includes(key)} onChange={() => onSelect(selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key])} />
                  </td>
                )}
                {columns.map((c, i) => {
                  const body = c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? "");
                  return (
                    <td key={c.key} className={cx(cell, "whitespace-nowrap", c.align === "end" && "text-right tabular-nums")}>
                      {i === 0 && onRowClick ? (
                        <button type="button" className="font-semibold underline-offset-4 hover:underline" onClick={(e) => { e.stopPropagation(); onRowClick(row); }}>{body}</button>
                      ) : body}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  const from = Math.max(1, Math.min(page - 2, pages - 4));
  const list = Array.from({ length: Math.min(5, pages) }, (_, i) => from + i);
  const btn = "inline-grid size-9 place-items-center rounded-edge text-label font-semibold tabular-nums disabled:opacity-35";
  return (
    <nav aria-label={say("쪽 이동", "Pages")} className="flex items-center justify-center gap-1">
      <button type="button" aria-label={say("이전 쪽", "Previous page")} className={cx(btn, "hover:bg-sunken")} disabled={page <= 1} onClick={() => onChange(page - 1)}><Icon name="chevron-left" size={16} /></button>
      {list.map((n) => (
        <button key={n} type="button" aria-current={n === page ? "page" : undefined} className={cx(btn, n === page ? "bg-ink text-surface" : "hover:bg-sunken")} onClick={() => onChange(n)}>{n}</button>
      ))}
      <button type="button" aria-label={say("다음 쪽", "Next page")} className={cx(btn, "hover:bg-sunken")} disabled={page >= pages} onClick={() => onChange(page + 1)}><Icon name="chevron-right" size={16} /></button>
    </nav>
  );
}
