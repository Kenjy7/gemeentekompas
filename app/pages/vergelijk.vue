<script setup lang="ts">
import type { Series } from "~/components/LineChart.vue";
import type { Summary } from "#shared/types/statbel";
import { fmtCompactEuro, fmtEuro, fmtInt, fmtOne, fmtPct, fmtSigned } from "#shared/utils/format";

useHead({ title: "Vergelijk gemeenten" });

const COLORS = [
  { stroke: "stroke-accent", fill: "fill-accent bg-accent", dot: "bg-accent" },
  { stroke: "stroke-region", fill: "fill-region bg-region", dot: "bg-region" },
  { stroke: "stroke-women", fill: "fill-women bg-women", dot: "bg-women" },
];

const ROWS: { label: string; value: (s: Summary) => string; text?: boolean }[] = [
  { label: "Provincie", value: (s) => s.provName.replace("Provincie ", ""), text: true },
  { label: "Inwoners", value: (s) => fmtInt(s.pop) },
  { label: "Mediaanleeftijd", value: (s) => `${fmtInt(s.medianAge)} jaar` },
  { label: "Zonder Belgische nationaliteit", value: (s) => fmtPct(s.foreignPct) },
  { label: "Inkomen per inwoner", value: (s) => fmtEuro(s.incomePerResident) },
  { label: "Inkomen per aangifte", value: (s) => fmtEuro(s.incomePerDeclaration) },
  { label: "Mediaanprijs huis", value: (s) => fmtEuro(s.houseMedian) },
  { label: "Huis, verandering 5 jaar", value: (s) => fmtSigned(s.houseChange5y) },
  { label: "Mediaanprijs appartement", value: (s) => fmtEuro(s.apartmentMedian) },
  { label: "Huis in jaarinkomens", value: (s) => fmtOne(s.affordability) },
];

// The choice lives in the URL (?g=leuven,hoegaarden), so the link can be shared.
const route = useRoute();
const g = computed(() => String(route.query.g ?? ""));
const { data } = await useFetch("/api/vergelijk", { query: { g } });
const chosen = computed(() => data.value?.chosen ?? []);

function pick(slot: number, slug: string) {
  const next = chosen.value.map((c) => c.slug);
  next[slot] = slug;
  const q = next.filter(Boolean).join(",");
  navigateTo({ query: q ? { g: q } : {} }, { replace: true });
}

function toSeries(field: "income" | "house"): Series[] {
  return chosen.value.map((c, i) => ({ name: c.name, ...COLORS[i]!, values: c[field] }));
}
</script>

<template>
  <div class="space-y-8">
    <header class="max-w-3xl space-y-2">
      <h1 class="text-4xl font-semibold tracking-tight">Vergelijk gemeenten</h1>
      <p class="text-muted text-lg">Zet tot drie gemeenten naast elkaar. De link in je adresbalk kan je delen.</p>
    </header>

    <div v-if="data" class="space-y-8">
      <div class="grid gap-3 sm:grid-cols-3">
        <div v-for="slot in [0, 1, 2]" :key="slot">
          <label :for="`slot-${slot}`" class="text-muted mb-1 block text-xs font-medium">Gemeente {{ slot + 1 }}</label>
          <select
            :id="`slot-${slot}`"
            :value="chosen[slot]?.slug ?? ''"
            :disabled="slot > chosen.length"
            class="border-line bg-card w-full rounded-lg border px-3 py-2 text-sm"
            @change="pick(slot, ($event.target as HTMLSelectElement).value)"
          >
            <option value="">{{ slot === 0 ? "Kies een gemeente" : "Voeg toe…" }}</option>
            <option v-for="o in data.options" :key="o.slug" :value="o.slug">{{ o.name }}</option>
          </select>
        </div>
      </div>

      <p
        v-if="chosen.length === 0"
        class="text-muted border-line rounded-xl border border-dashed p-10 text-center text-sm"
      >
        Kies hierboven twee of drie gemeenten om ze naast elkaar te zetten.
      </p>
      <template v-else>
        <div class="border-line bg-card overflow-x-auto rounded-xl border">
          <table class="w-full text-sm">
            <thead class="border-line border-b">
              <tr>
                <th class="px-4 py-3" />
                <th v-for="(c, i) in chosen" :key="c.slug" class="px-4 py-3 text-right">
                  <NuxtLink :to="`/gemeente/${c.slug}`" class="inline-flex items-center gap-2 font-semibold hover:underline">
                    <span :class="['size-2.5 rounded-full', COLORS[i]!.dot]" aria-hidden="true" />
                    {{ c.name }}
                  </NuxtLink>
                </th>
              </tr>
            </thead>
            <tbody class="divide-line divide-y">
              <tr v-for="r in ROWS" :key="r.label">
                <th scope="row" class="text-muted px-4 py-2.5 text-left font-normal">{{ r.label }}</th>
                <td
                  v-for="c in chosen"
                  :key="c.slug"
                  :class="['px-4 py-2.5 text-right', !r.text && 'font-mono tabular-nums']"
                >
                  {{ r.value(c) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="grid gap-6 lg:grid-cols-2">
          <section class="border-line bg-card space-y-3 rounded-xl border p-5">
            <h2 class="font-semibold">Inkomen per inwoner</h2>
            <LineChart
              label="Inkomen per inwoner"
              :years="data.incomeYears"
              :format="fmtCompactEuro"
              :series="toSeries('income')"
            />
          </section>
          <section class="border-line bg-card space-y-3 rounded-xl border p-5">
            <h2 class="font-semibold">Mediaanprijs huis</h2>
            <LineChart
              label="Mediaanprijs huis"
              :years="data.immoYears"
              :format="fmtCompactEuro"
              :series="toSeries('house')"
            />
          </section>
        </div>
      </template>
    </div>
  </div>
</template>
