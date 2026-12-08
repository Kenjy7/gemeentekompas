<script setup lang="ts">
export interface Series {
  name: string;
  /** Tailwind stroke class, e.g. "stroke-accent". */
  stroke: string;
  /** Matching fill class for the legend swatch. */
  fill: string;
  dashed?: boolean;
  values: Record<string, number | null>;
}

const props = withDefaults(
  defineProps<{
    series: Series[];
    years: string[];
    format: (n: number) => string;
    label: string;
    /** Full-width charts get a wider canvas so labels keep a readable size. */
    wide?: boolean;
  }>(),
  { wide: false },
);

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

const pad = { top: 14, right: 12, bottom: 28, left: 62 };

// A small canvas scaled up keeps the 13px labels legible on phones too.
const chart = computed(() => {
  const W = props.wide ? 960 : 480;
  const H = props.wide ? 300 : 250;
  const { years, series } = props;
  const all = series.flatMap((s) => years.map((y) => s.values[y]).filter((v): v is number => v != null));
  if (all.length === 0) return null;
  const ticks = niceTicks(Math.min(...all) * 0.95, Math.max(...all) * 1.02);
  const yMin = ticks[0]!;
  const yMax = ticks.at(-1)!;
  const x = (i: number) => pad.left + (i / Math.max(1, years.length - 1)) * (W - pad.left - pad.right);
  const y = (v: number) => pad.top + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - pad.top - pad.bottom);
  const every = Math.ceil(years.length / 8);

  const xLabels = years
    .map((yr, i) => ({ yr, x: x(i), show: (i % every === 0 && years.length - 1 - i > every / 2) || i === years.length - 1 }))
    .filter((l) => l.show);

  // Gaps (null) break the line.
  const lines = series.map((s, si) => {
    let d = "";
    let pen = false;
    const dots: { yr: string; cx: number; cy: number; r: number; title: string }[] = [];
    years.forEach((yr, i) => {
      const v = s.values[yr];
      if (v == null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
      // A point without neighbours has no line through it; draw it bigger.
      const alone = s.values[years[i - 1] ?? ""] == null && s.values[years[i + 1] ?? ""] == null;
      dots.push({ yr, cx: x(i), cy: y(v), r: alone ? 4 : si === 0 ? 3 : 2, title: `${s.name}, ${yr}: ${props.format(v)}` });
    });
    return { s, d, dots, width: si === 0 ? 2.5 : 1.75 };
  });

  return { W, H, ticks: ticks.map((t) => ({ t, y: y(t) })), xLabels, lines };
});
</script>

<template>
  <p v-if="!chart" class="text-muted text-sm">Geen gegevens beschikbaar.</p>
  <figure v-else class="space-y-3">
    <svg :viewBox="`0 0 ${chart.W} ${chart.H}`" role="img" :aria-label="label" class="h-auto w-full overflow-visible">
      <g v-for="tick in chart.ticks" :key="tick.t">
        <line :x1="pad.left" :x2="chart.W - pad.right" :y1="tick.y" :y2="tick.y" class="stroke-line" stroke-width="1" />
        <text :x="pad.left - 8" :y="tick.y" dy="0.32em" text-anchor="end" class="fill-muted text-[13px]">
          {{ format(tick.t) }}
        </text>
      </g>
      <text
        v-for="l in chart.xLabels"
        :key="l.yr"
        :x="l.x"
        :y="chart.H - 8"
        text-anchor="middle"
        class="fill-muted text-[13px]"
      >
        {{ l.yr }}
      </text>
      <g v-for="line in chart.lines" :key="line.s.name">
        <path
          :d="line.d"
          fill="none"
          :class="line.s.stroke"
          :stroke-width="line.width"
          :stroke-dasharray="line.s.dashed ? '5 4' : undefined"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        <circle
          v-for="dot in line.dots"
          :key="dot.yr"
          :cx="dot.cx"
          :cy="dot.cy"
          :r="dot.r"
          :class="[line.s.fill, 'stroke-card']"
          stroke-width="1"
        >
          <title>{{ dot.title }}</title>
        </circle>
      </g>
    </svg>
    <figcaption class="flex flex-wrap gap-x-4 gap-y-1 text-xs">
      <span v-for="s in series" :key="s.name" class="text-muted inline-flex items-center gap-1.5">
        <span :class="['inline-block h-0.5 w-4 rounded', s.fill]" aria-hidden="true" />
        {{ s.name }}
      </span>
    </figcaption>
  </figure>
</template>
