<script setup lang="ts">
import { fmtEuro, fmtInt, fmtSigned } from "#shared/utils/format";
import type { Summary } from "#shared/types/statbel";

const props = defineProps<{ rows: Summary[]; regions: { code: string; name: string }[]; year: string }>();

const STEPS = [150_000, 200_000, 250_000, 300_000, 350_000, 400_000, 500_000, 750_000];
const KINDS = [
  { value: "house", label: "Huis" },
  { value: "apartment", label: "Appartement" },
] as const;

const budget = ref(300_000);
const kind = ref<"house" | "apartment">("house");
const region = ref("all");

const priceOf = (s: Summary) => (kind.value === "house" ? s.houseMedian : s.apartmentMedian);
const salesOf = (s: Summary) => (kind.value === "house" ? s.houseSales : s.apartmentSales);

// The most expensive first: that is where the budget goes furthest.
const matches = computed(() =>
  props.rows
    .filter((s) => (region.value === "all" || s.rgn === region.value) && (priceOf(s) ?? Infinity) <= budget.value)
    .sort((a, b) => (priceOf(b) ?? 0) - (priceOf(a) ?? 0)),
);

const withPrice = computed(() => props.rows.filter((s) => priceOf(s) != null).length);
const stepLabel = (s: number) => fmtEuro(s).replace(".000", "k").replace(/\s/g, "");
</script>

<template>
  <div class="space-y-6">
    <div class="border-line bg-card grid gap-5 rounded-xl border p-5 md:grid-cols-[2fr_1fr_1fr]">
      <div class="space-y-2">
        <label for="budget" class="flex items-baseline justify-between text-sm font-medium">
          Budget
          <span class="font-mono text-xl tabular-nums">{{ fmtEuro(budget) }}</span>
        </label>
        <input
          id="budget"
          v-model.number="budget"
          type="range"
          min="100000"
          max="1000000"
          step="10000"
          class="accent-accent w-full"
        />
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="s in STEPS"
            :key="s"
            type="button"
            :class="[
              'rounded-md border px-2 py-0.5 text-xs',
              budget === s ? 'border-accent text-accent' : 'border-line text-muted hover:text-ink',
            ]"
            @click="budget = s"
          >
            {{ stepLabel(s) }}
          </button>
        </div>
      </div>
      <fieldset class="space-y-2">
        <legend class="text-sm font-medium">Type</legend>
        <label v-for="k in KINDS" :key="k.value" class="flex items-center gap-2 text-sm">
          <input v-model="kind" type="radio" name="kind" :value="k.value" class="accent-accent" />
          {{ k.label }}
        </label>
      </fieldset>
      <div class="space-y-2">
        <label for="region" class="text-sm font-medium">Gewest</label>
        <select id="region" v-model="region" class="border-line bg-paper w-full rounded-lg border px-3 py-2 text-sm">
          <option value="all">Heel België</option>
          <option v-for="r in regions" :key="r.code" :value="r.code">{{ r.name }}</option>
        </select>
      </div>
    </div>

    <p class="text-sm" aria-live="polite">
      <span class="font-semibold">{{ matches.length }}</span> van de {{ withPrice }} gemeenten met een mediaanprijs
      hadden in {{ year }} een mediaan{{ kind === "house" ? "huis" : "appartement" }} onder {{ fmtEuro(budget) }}. De
      duurste staan bovenaan: daar kom je het verst met je budget.
    </p>

    <ul v-if="matches.length > 0" class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="s in matches.slice(0, 60)" :key="s.code">
        <NuxtLink
          :to="`/gemeente/${s.slug}`"
          class="border-line bg-card hover:border-accent block rounded-xl border p-4 transition-colors"
        >
          <div class="flex items-baseline justify-between gap-2">
            <span class="font-medium">{{ s.name }}</span>
            <span class="font-mono tabular-nums">{{ fmtEuro(priceOf(s)) }}</span>
          </div>
          <div class="text-muted mt-1 flex justify-between text-xs">
            <span>{{ s.provName.replace("Provincie ", "") }}</span>
            <span>
              {{ fmtInt(salesOf(s)) }} verkopen
              <template v-if="kind === 'house' && s.houseChange5y != null">
                · {{ fmtSigned(s.houseChange5y) }} in 5 jaar
              </template>
            </span>
          </div>
          <BudgetBar :value="priceOf(s) ?? 0" :max="budget" />
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="text-muted border-line rounded-xl border border-dashed p-8 text-center text-sm">
      Geen gemeenten onder dit budget. Probeer een hoger bedrag of een ander gewest.
    </p>
    <p v-if="matches.length > 60" class="text-muted text-sm">En nog {{ matches.length - 60 }} andere.</p>
  </div>
</template>
