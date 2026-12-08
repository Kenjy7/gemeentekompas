<script setup lang="ts">
import { fmtEuro, fmtInt, fmtOne, fmtPct, fmtSigned } from "#shared/utils/format";
import type { Summary } from "#shared/types/statbel";

type Key = keyof Pick<
  Summary,
  "name" | "pop" | "medianAge" | "incomePerResident" | "houseMedian" | "houseChange5y" | "affordability" | "foreignPct"
>;

const COLUMNS: { key: Key; label: string; title: string; format: (s: Summary) => string; numeric: boolean }[] = [
  { key: "name", label: "Gemeente", title: "", format: (s) => s.name, numeric: false },
  { key: "pop", label: "Inwoners", title: "Op 1 januari", format: (s) => fmtInt(s.pop), numeric: true },
  { key: "medianAge", label: "Med. leeftijd", title: "De helft van de inwoners is jonger", format: (s) => fmtInt(s.medianAge), numeric: true },
  { key: "incomePerResident", label: "Inkomen/inw.", title: "Netto belastbaar inkomen per inwoner", format: (s) => fmtEuro(s.incomePerResident), numeric: true },
  { key: "houseMedian", label: "Huis (mediaan)", title: "Mediaanprijs van een verkocht huis", format: (s) => fmtEuro(s.houseMedian), numeric: true },
  { key: "houseChange5y", label: "5 jaar", title: "Verandering mediaanprijs huis over vijf jaar", format: (s) => fmtSigned(s.houseChange5y), numeric: true },
  { key: "affordability", label: "Jaarinkomens", title: "Mediaanprijs huis gedeeld door het gemiddelde inkomen per aangifte", format: (s) => fmtOne(s.affordability), numeric: true },
  { key: "foreignPct", label: "Niet-Belg", title: "Aandeel inwoners zonder Belgische nationaliteit", format: (s) => fmtPct(s.foreignPct), numeric: true },
];

const props = defineProps<{ rows: Summary[]; regions: { code: string; name: string }[] }>();

const sort = ref<{ key: Key; desc: boolean }>({ key: "pop", desc: true });
const region = ref("all");
const showAll = ref(false);

const sorted = computed(() => {
  const { key, desc } = sort.value;
  return props.rows
    .filter((r) => region.value === "all" || r.rgn === region.value)
    .sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = typeof av === "string" ? av.localeCompare(String(bv), "nl") : av - Number(bv);
      return desc ? -cmp : cmp;
    });
});

const shown = computed(() => (showAll.value ? sorted.value : sorted.value.slice(0, 25)));

function sortBy(c: (typeof COLUMNS)[number]) {
  sort.value = { key: c.key, desc: sort.value.key === c.key ? !sort.value.desc : c.numeric };
}

function cellClass(c: (typeof COLUMNS)[number], r: Summary): string {
  const parts = ["px-3 py-2.5"];
  if (c.numeric) parts.push("text-right font-mono tabular-nums");
  if (c.key === "houseChange5y" && r.houseChange5y != null) parts.push(r.houseChange5y > 0 ? "text-up" : "text-down");
  return parts.join(" ");
}
</script>

<template>
  <div class="space-y-3">
    <RegionFilter v-model="region" :regions="regions" />
    <div class="border-line bg-card overflow-x-auto rounded-xl border">
      <table class="w-full min-w-[760px] text-sm">
        <thead class="border-line text-muted border-b text-xs">
          <tr>
            <th class="w-10 px-3 py-3 text-right font-medium">#</th>
            <th
              v-for="c in COLUMNS"
              :key="c.key"
              :title="c.title || undefined"
              :aria-sort="sort.key === c.key ? (sort.desc ? 'descending' : 'ascending') : undefined"
              :class="['px-3 py-3 font-medium', c.numeric ? 'text-right' : 'text-left']"
            >
              <button
                type="button"
                :class="['hover:text-ink inline-flex items-center gap-1', sort.key === c.key && 'text-ink']"
                @click="sortBy(c)"
              >
                {{ c.label }}
                <IconArrowUpDown class="size-3 opacity-60" />
              </button>
            </th>
          </tr>
        </thead>
        <tbody class="divide-line divide-y">
          <tr v-for="(r, i) in shown" :key="r.code" class="hover:bg-paper">
            <td class="text-muted px-3 py-2.5 text-right tabular-nums">{{ i + 1 }}</td>
            <td v-for="c in COLUMNS" :key="c.key" :class="cellClass(c, r)">
              <NuxtLink v-if="c.key === 'name'" :to="`/gemeente/${r.slug}`" class="font-medium hover:underline">
                {{ r.name }}
                <span class="text-muted ml-2 text-xs font-normal">{{ r.provName.replace("Provincie ", "") }}</span>
              </NuxtLink>
              <template v-else>{{ c.format(r) }}</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <button v-if="sorted.length > 25" type="button" class="text-accent text-sm hover:underline" @click="showAll = !showAll">
      {{ showAll ? "Toon minder" : `Toon alle ${sorted.length} gemeenten` }}
    </button>
  </div>
</template>
