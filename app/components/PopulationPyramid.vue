<script setup lang="ts">
import { fmtOne } from "#shared/utils/format";

/**
 * Population pyramid in percent of the total, so a village and a city can be
 * compared. The outline shows the reference (Belgium) for the same band.
 */
const props = defineProps<{ m: number[]; f: number[]; refM: number[]; refF: number[]; name: string; refName: string }>();

const BANDS = Array.from({ length: 20 }, (_, i) => (i === 19 ? "95+" : `${i * 5}-${i * 5 + 4}`));
const W = 480;
const row = 13;
const H = row * 20 + 24;
const mid = W / 2;
const half = mid - 44;

const bars = computed(() => {
  const max = Math.max(...props.m, ...props.f, ...props.refM, ...props.refF, 0.1);
  const w = (v: number) => (v / max) * half;
  return BANDS.map((label, i) => {
    const y = (19 - i) * row;
    const m = props.m[i] ?? 0;
    const f = props.f[i] ?? 0;
    return {
      label,
      y,
      showLabel: i % 2 === 0,
      men: { x: mid - 22 - w(m), width: w(m), title: `Mannen ${label}: ${fmtOne(m)}%` },
      women: { width: w(f), title: `Vrouwen ${label}: ${fmtOne(f)}%` },
      ref: `M${mid - 22 - w(props.refM[i] ?? 0)},${y + 1}v${row - 2}M${mid + 22 + w(props.refF[i] ?? 0)},${y + 1}v${row - 2}`,
    };
  });
});
</script>

<template>
  <figure class="space-y-3">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`Bevolkingspiramide van ${name}`" class="h-auto w-full">
      <g v-for="b in bars" :key="b.label">
        <rect :x="b.men.x" :y="b.y + 1" :width="b.men.width" :height="row - 2" rx="2" class="fill-men">
          <title>{{ b.men.title }}</title>
        </rect>
        <rect :x="mid + 22" :y="b.y + 1" :width="b.women.width" :height="row - 2" rx="2" class="fill-women">
          <title>{{ b.women.title }}</title>
        </rect>
        <path :d="b.ref" class="stroke-ink" stroke-width="1.5" />
        <text v-if="b.showLabel" :x="mid" :y="b.y + row / 2" dy="0.32em" text-anchor="middle" class="fill-muted text-[11px]">
          {{ b.label }}
        </text>
      </g>
      <text :x="mid - 22" :y="H - 4" text-anchor="end" class="fill-muted text-[12px]">← mannen</text>
      <text :x="mid + 22" :y="H - 4" class="fill-muted text-[11px]">vrouwen →</text>
    </svg>
    <figcaption class="text-muted flex flex-wrap gap-x-4 gap-y-1 text-xs">
      <span class="inline-flex items-center gap-1.5">
        <span class="bg-men inline-block size-2.5 rounded-sm" aria-hidden="true" /> Mannen in {{ name }}
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="bg-women inline-block size-2.5 rounded-sm" aria-hidden="true" /> Vrouwen in {{ name }}
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="bg-ink inline-block h-2.5 w-0.5" aria-hidden="true" /> {{ refName }}
      </span>
    </figcaption>
  </figure>
</template>
