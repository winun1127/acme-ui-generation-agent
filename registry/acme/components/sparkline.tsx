export function Sparkline({ values, label, width = 96, height = 32 }: { values: number[]; label: string; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const at = values.map((v, i) => [3 + (i / (values.length - 1)) * (width - 6), height - 3 - ((v - min) / span) * (height - 6)] as const);
  const [x, y] = at[at.length - 1];
  return (
    <svg width={width} height={height} role="img" aria-label={`${label}: ${values.join(", ")}`} className="text-series-1">
      <polyline points={at.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={3} fill="currentColor" />
    </svg>
  );
}
