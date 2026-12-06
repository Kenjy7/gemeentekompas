export interface Series {
  name: string;
  /** Tailwind stroke class, e.g. "stroke-accent". */
  stroke: string;
  /** Matching fill class for the legend swatch. */
  fill: string;
  dashed?: boolean;
  values: Record<string, number | null>;
}

function niceTicks(min: number, max: number, count = 4): number[] {
  const span = max - min || 1;
  const raw = span / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step / 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}

/** Static SVG line chart with one x value per year. Gaps (null) break the line. */
export function LineChart({
  series,
  years,
  format,
  label,
  wide = false,
}: {
  series: Series[];
  years: string[];
  format: (n: number) => string;
  label: string;
  /** Full-width charts get a wider canvas so labels keep a readable size. */
  wide?: boolean;
}) {
  // A small canvas scaled up keeps the 13px labels legible on phones too.
  const W = wide ? 960 : 480;
  const H = wide ? 300 : 250;
  const pad = { top: 14, right: 12, bottom: 28, left: 62 };
  const all = series.flatMap((s) => years.map((y) => s.values[y]).filter((v): v is number => v != null));
  if (all.length === 0) return <p className="text-muted text-sm">Geen gegevens beschikbaar.</p>;
  const ticks = niceTicks(Math.min(...all) * 0.95, Math.max(...all) * 1.02);
  const yMin = ticks[0];
  const yMax = ticks.at(-1)!;
  const x = (i: number) => pad.left + (i / Math.max(1, years.length - 1)) * (W - pad.left - pad.right);
  const y = (v: number) => pad.top + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - pad.top - pad.bottom);
  const every = Math.ceil(years.length / 8);

  const paths = series.map((s) => {
    let d = "";
    let pen = false;
    years.forEach((yr, i) => {
      const v = s.values[yr];
      if (v == null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  });

  return (
    <figure className="space-y-3">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-auto w-full overflow-visible">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth={1} />
            <text x={pad.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[13px]">
              {format(t)}
            </text>
          </g>
        ))}
        {years.map((yr, i) =>
          (i % every === 0 && years.length - 1 - i >= every / 2) || i === years.length - 1 ? (
            <text key={yr} x={x(i)} y={H - 8} textAnchor="middle" className="fill-muted text-[13px]">
              {yr}
            </text>
          ) : null,
        )}
        {series.map((s, si) => (
          <g key={s.name}>
            <path
              d={paths[si]}
              fill="none"
              className={s.stroke}
              strokeWidth={si === 0 ? 2.5 : 1.75}
              strokeDasharray={s.dashed ? "5 4" : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {years.map((yr, i) => {
              const v = s.values[yr];
              if (v == null) return null;
              // A point without neighbours has no line through it; draw it bigger.
              const alone = s.values[years[i - 1]] == null && s.values[years[i + 1]] == null;
              return (
                <circle key={yr} cx={x(i)} cy={y(v)} r={alone ? 4 : si === 0 ? 3 : 2} className={`${s.fill} stroke-card`} strokeWidth={1}>
                  <title>{`${s.name}, ${yr}: ${format(v)}`}</title>
                </circle>
              );
            })}
          </g>
        ))}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {series.map((s) => (
          <span key={s.name} className="text-muted inline-flex items-center gap-1.5">
            <span className={`inline-block h-0.5 w-4 rounded ${s.fill}`} aria-hidden />
            {s.name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
