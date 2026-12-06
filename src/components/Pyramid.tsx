import { fmtOne } from "@/lib/format";

const BANDS = Array.from({ length: 20 }, (_, i) => (i === 19 ? "95+" : `${i * 5}-${i * 5 + 4}`));

/**
 * Population pyramid in percent of the total, so a village and a city can be
 * compared. The outline shows the reference (Belgium) for the same band.
 */
export function Pyramid({
  m,
  f,
  refM,
  refF,
  name,
  refName,
}: {
  m: number[];
  f: number[];
  refM: number[];
  refF: number[];
  name: string;
  refName: string;
}) {
  const W = 480;
  const row = 13;
  const H = row * 20 + 24;
  const mid = W / 2;
  const half = mid - 44;
  const max = Math.max(...m, ...f, ...refM, ...refF, 0.1);
  const w = (v: number) => (v / max) * half;
  const yOf = (i: number) => (19 - i) * row;

  return (
    <figure className="space-y-3">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Bevolkingspiramide van ${name}`} className="h-auto w-full">
        {BANDS.map((label, i) => {
          const y = yOf(i);
          return (
            <g key={label}>
              <rect x={mid - 22 - w(m[i])} y={y + 1} width={w(m[i])} height={row - 2} rx={2} className="fill-men">
                <title>{`Mannen ${label}: ${fmtOne(m[i])}%`}</title>
              </rect>
              <rect x={mid + 22} y={y + 1} width={w(f[i])} height={row - 2} rx={2} className="fill-women">
                <title>{`Vrouwen ${label}: ${fmtOne(f[i])}%`}</title>
              </rect>
              <path
                d={`M${mid - 22 - w(refM[i])},${y + 1}v${row - 2}M${mid + 22 + w(refF[i])},${y + 1}v${row - 2}`}
                className="stroke-ink"
                strokeWidth={1.5}
              />
              {i % 2 === 0 && (
                <text x={mid} y={y + row / 2} dy="0.32em" textAnchor="middle" className="fill-muted text-[11px]">
                  {label}
                </text>
              )}
            </g>
          );
        })}
        <text x={mid - 22} y={H - 4} textAnchor="end" className="fill-muted text-[12px]">
          ← mannen
        </text>
        <text x={mid + 22} y={H - 4} className="fill-muted text-[11px]">
          vrouwen →
        </text>
      </svg>
      <figcaption className="text-muted flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-men inline-block size-2.5 rounded-sm" aria-hidden /> Mannen in {name}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-women inline-block size-2.5 rounded-sm" aria-hidden /> Vrouwen in {name}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="bg-ink inline-block h-2.5 w-0.5" aria-hidden /> {refName}
        </span>
      </figcaption>
    </figure>
  );
}
