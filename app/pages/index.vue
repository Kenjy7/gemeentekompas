<script setup lang="ts">
import { fmtEuro, fmtInt, fmtPct } from "#shared/utils/format";
import { immoMedian, incomePerResident } from "#shared/utils/metrics";

const { data } = await useFetch("/api/overview");
const searchItems = computed(() => data.value?.summaries.map((s) => ({ slug: s.slug, name: s.name, sub: s.provName })) ?? []);
</script>

<template>
  <div v-if="data" class="space-y-12">
    <section class="max-w-3xl space-y-5">
      <h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">Elke Belgische gemeente in cijfers</h1>
      <p class="text-muted text-lg">
        Hoeveel mensen er wonen, hoe oud ze zijn, wat ze verdienen en wat een huis er kost. Gebaseerd op open data van
        Statbel, vergeleken met je gewest en heel België.
      </p>
      <SearchBox :items="searchItems" />
    </section>

    <section aria-labelledby="be-title" class="space-y-3">
      <h2 id="be-title" class="text-muted text-sm font-semibold tracking-wide uppercase">België</h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Inwoners"
          :value="fmtInt(data.belgium.pop)"
          :note="`${fmtPct((data.belgium.foreign / data.belgium.pop) * 100)} zonder Belgische nationaliteit`"
        />
        <StatCard
          label="Mediaanleeftijd"
          :value="`${fmtInt(data.belgium.medianAge)} jaar`"
          note="De helft is jonger, de helft ouder"
        />
        <StatCard
          :label="`Inkomen per inwoner (${data.incomeYear})`"
          :value="fmtEuro(incomePerResident(data.belgium, data.incomeYear))"
          note="Netto belastbaar, gemiddeld"
        />
        <StatCard
          :label="`Mediaanprijs huis (${data.immoYear})`"
          :value="fmtEuro(immoMedian(data.belgium, data.immoYear))"
          :note="`Appartement: ${fmtEuro(immoMedian(data.belgium, data.immoYear, 'apartments'))}`"
        />
      </div>
    </section>

    <section aria-labelledby="rank-title" class="space-y-4">
      <div>
        <h2 id="rank-title" class="text-2xl font-semibold tracking-tight">Ranglijst</h2>
        <p class="text-muted mt-1 text-sm">
          Klik op een kolom om te sorteren. "Jaarinkomens" is hoeveel keer het gemiddelde jaarinkomen per aangifte een
          doorsneehuis kost: hoe lager, hoe betaalbaarder.
        </p>
      </div>
      <RankingTable :rows="data.summaries" :regions="data.regions" />
    </section>
  </div>
</template>
