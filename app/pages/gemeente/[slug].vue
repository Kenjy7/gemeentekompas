<script setup lang="ts">
import type { Series } from "~/components/LineChart.vue";
import type { Area } from "#shared/types/statbel";
import { fmtCompactEuro, fmtEuro, fmtInt, fmtOne, fmtPct, fmtSigned } from "#shared/utils/format";
import {
  ageGroups,
  immoMedian,
  immoSales,
  incomePerDeclaration,
  incomePerResident,
  pctChange,
  pyramidShares,
} from "#shared/utils/metrics";

const route = useRoute();
const slug = computed(() => String(route.params.slug));
const { data, error } = await useFetch(() => `/api/gemeente/${slug.value}`);
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: "Gemeente niet gevonden", fatal: true });
}

const diff = (a: number | null, b: number | null) => pctChange(b, a);
const short = (name: string) => name.replace(" Hoofdstedelijk", "");
const series = (area: Area, years: string[], pick: (a: Area, y: string) => number | null) =>
  Object.fromEntries(years.map((y) => [y, pick(area, y)]));

const view = computed(() => {
  const d = data.value!;
  const m = d.municipality;
  const be = d.belgium;
  const region = d.region;
  const incomeYears = Object.keys(be.inc).sort();
  const immoYears = Object.keys(be.immo).sort();
  const share = pyramidShares(m);
  const refShare = pyramidShares(be);
  const regionHouse = immoMedian(region, d.immoYear);
  const regionDecl = incomePerDeclaration(region, d.incomeYear);

  const incomeSeries: Series[] = [
    { name: m.name, stroke: "stroke-accent", fill: "fill-accent bg-accent", values: series(m, incomeYears, incomePerResident) },
    { name: region.name, stroke: "stroke-region", fill: "fill-region bg-region", values: series(region, incomeYears, incomePerResident) },
    { name: "België", stroke: "stroke-belgium", fill: "fill-belgium bg-belgium", dashed: true, values: series(be, incomeYears, incomePerResident) },
  ];
  const immoSeries: Series[] = [
    { name: `Huizen in ${m.name}`, stroke: "stroke-accent", fill: "fill-accent bg-accent", values: series(m, immoYears, (a, y) => immoMedian(a, y)) },
    { name: `Appartementen in ${m.name}`, stroke: "stroke-women", fill: "fill-women bg-women", values: series(m, immoYears, (a, y) => immoMedian(a, y, "apartments")) },
    { name: `Huizen in ${region.name}`, stroke: "stroke-region", fill: "fill-region bg-region", dashed: true, values: series(region, immoYears, (a, y) => immoMedian(a, y)) },
  ];

  return {
    ...d,
    m,
    be,
    region,
    incomeYears,
    immoYears,
    inc: incomePerResident(m, d.incomeYear),
    house: immoMedian(m, d.immoYear),
    flat: immoMedian(m, d.immoYear, "apartments"),
    groups: ageGroups(m),
    share,
    refShare,
    regionAfford: regionHouse != null && regionDecl ? regionHouse / regionDecl : null,
    incomeSeries,
    immoSeries,
  };
});

useHead(() => ({
  title: view.value.m.name,
  meta: [{ name: "description", content: `Bevolking, inkomen en vastgoedprijzen van ${view.value.m.name} (${view.value.m.provName}).` }],
}));
</script>

<template>
  <article class="space-y-12">
    <header class="space-y-3">
      <nav aria-label="Kruimelpad" class="text-muted text-sm">
        <NuxtLink to="/" class="hover:text-ink">België</NuxtLink>
        / {{ view.region.name }} / {{ view.m.provName.replace("Provincie ", "") }} /
        {{ view.m.dstrName.replace("Arrondissement ", "") }}
      </nav>
      <h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">
        {{ view.m.name }}
        <span v-if="view.m.nameFr !== view.m.name" class="text-muted ml-3 text-2xl font-normal">{{ view.m.nameFr }}</span>
      </h1>
      <p class="text-muted max-w-3xl text-lg">
        {{ view.m.name }} telt {{ fmtInt(view.m.pop) }} inwoners, de helft is jonger dan {{ fmtInt(view.m.medianAge) }}
        jaar. Het gemiddelde inkomen per inwoner is {{ fmtEuro(view.inc) }}, plaats {{ view.incomeRank.pos }} van
        {{ view.incomeRank.of }} gemeenten.
        <template v-if="view.house != null">
          Een huis kostte er in {{ view.immoYear }} doorgaans {{ fmtEuro(view.house) }}.
        </template>
        <template v-else>
          Er waren in {{ view.immoYear }} te weinig huisverkopen voor een betrouwbare mediaanprijs.
        </template>
      </p>
      <NuxtLink :to="`/vergelijk?g=${slug}`" class="text-accent inline-block text-sm hover:underline">
        Vergelijk met een andere gemeente →
      </NuxtLink>
    </header>

    <section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Kerncijfers">
      <StatCard
        label="Inwoners"
        :value="fmtInt(view.m.pop)"
        :note="`${fmtPct((view.m.foreign / view.m.pop) * 100)} zonder Belgische nationaliteit`"
      />
      <StatCard label="Mediaanleeftijd" :value="`${fmtInt(view.m.medianAge)} jaar`">
        <CompareLine :label="short(view.region.name)" :value="`${fmtInt(view.region.medianAge)} jaar`" :diff="null" />
        <CompareLine label="België" :value="`${fmtInt(view.be.medianAge)} jaar`" :diff="null" />
      </StatCard>
      <StatCard :label="`Inkomen per inwoner (${view.incomeYear})`" :value="fmtEuro(view.inc)">
        <CompareLine
          :label="short(view.region.name)"
          :value="fmtEuro(incomePerResident(view.region, view.incomeYear))"
          :diff="diff(view.inc, incomePerResident(view.region, view.incomeYear))"
        />
        <CompareLine
          label="België"
          :value="fmtEuro(incomePerResident(view.be, view.incomeYear))"
          :diff="diff(view.inc, incomePerResident(view.be, view.incomeYear))"
        />
      </StatCard>
      <StatCard
        :label="`Mediaanprijs huis (${view.immoYear})`"
        :value="fmtEuro(view.house)"
        :note="`${fmtInt(immoSales(view.m, view.immoYear))} verkopen`"
      >
        <CompareLine
          :label="short(view.region.name)"
          :value="fmtEuro(immoMedian(view.region, view.immoYear))"
          :diff="diff(view.house, immoMedian(view.region, view.immoYear))"
        />
        <CompareLine
          label="België"
          :value="fmtEuro(immoMedian(view.be, view.immoYear))"
          :diff="diff(view.house, immoMedian(view.be, view.immoYear))"
        />
      </StatCard>
    </section>

    <section class="grid gap-8 lg:grid-cols-2">
      <div class="border-line bg-card space-y-4 rounded-xl border p-5">
        <div>
          <h2 class="text-lg font-semibold">Wie woont er?</h2>
          <p class="text-muted text-sm">
            {{ fmtPct(view.groups.young) }} is jonger dan 20, {{ fmtPct(view.groups.working) }} tussen 20 en 64 en
            {{ fmtPct(view.groups.old) }} is 65 of ouder. De lijntjes tonen de verdeling in heel België.
          </p>
        </div>
        <PopulationPyramid
          :m="view.share.m"
          :f="view.share.f"
          :ref-m="view.refShare.m"
          :ref-f="view.refShare.f"
          :name="view.m.name"
          ref-name="België"
        />
      </div>

      <div class="border-line bg-card space-y-4 rounded-xl border p-5">
        <div>
          <h2 class="text-lg font-semibold">Inkomen per inwoner</h2>
          <p class="text-muted text-sm">
            Gemiddeld netto belastbaar inkomen per inwoner, {{ view.incomeYears[0] }}-{{ view.incomeYear }}. Per
            aangifte is dat {{ fmtEuro(incomePerDeclaration(view.m, view.incomeYear)) }}.
          </p>
        </div>
        <LineChart
          :label="`Inkomen per inwoner in ${view.m.name}, ${view.region.name} en België`"
          :years="view.incomeYears"
          :format="fmtCompactEuro"
          :series="view.incomeSeries"
        />
      </div>
    </section>

    <section class="border-line bg-card space-y-5 rounded-xl border p-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 class="text-lg font-semibold">Vastgoedprijzen</h2>
          <p class="text-muted max-w-2xl text-sm">
            Mediaanprijs van verkochte woningen per jaar. Statbel toont een mediaan pas vanaf 16 verkopen; jaren met
            minder verkopen vallen weg uit de lijn.
          </p>
        </div>
        <dl class="grid grid-cols-3 gap-6 text-sm">
          <div>
            <dt class="text-muted text-xs">Huis</dt>
            <dd class="font-mono text-lg tabular-nums">{{ fmtEuro(view.house) }}</dd>
          </div>
          <div>
            <dt class="text-muted text-xs">Appartement</dt>
            <dd class="font-mono text-lg tabular-nums">{{ fmtEuro(view.flat) }}</dd>
          </div>
          <div>
            <dt class="text-muted text-xs">Huis, 5 jaar</dt>
            <dd class="font-mono text-lg tabular-nums">{{ fmtSigned(view.summary.houseChange5y) }}</dd>
          </div>
        </dl>
      </div>
      <LineChart
        wide
        :label="`Mediaanprijs van huizen en appartementen in ${view.m.name}`"
        :years="view.immoYears"
        :format="fmtCompactEuro"
        :series="view.immoSeries"
      />
      <div class="bg-paper rounded-lg p-4 text-sm">
        <span class="font-semibold">Betaalbaarheid: </span>
        <template v-if="view.summary.affordability != null">
          een doorsneehuis kost hier {{ fmtOne(view.summary.affordability) }} keer het gemiddelde jaarinkomen per
          aangifte<template v-if="view.regionAfford != null"> (in het gewest {{ fmtOne(view.regionAfford) }} keer)</template>.
          Dat zegt iets over de verhouding tussen prijzen en inkomens van de mensen die er al wonen, niet over wat jij
          kan lenen.
        </template>
        <template v-else>niet te berekenen zonder mediaanprijs voor huizen.</template>
      </div>
    </section>

    <section v-if="view.sameDistrict.length > 0" class="space-y-3">
      <h2 class="text-lg font-semibold">
        Andere gemeenten in het arrondissement {{ view.m.dstrName.replace("Arrondissement ", "") }}
      </h2>
      <ul class="flex flex-wrap gap-2">
        <li v-for="s in view.sameDistrict" :key="s.slug">
          <NuxtLink
            :to="`/gemeente/${s.slug}`"
            class="border-line bg-card hover:border-accent hover:text-accent inline-block rounded-full border px-3 py-1 text-sm"
          >
            {{ s.name }}
          </NuxtLink>
        </li>
      </ul>
    </section>
  </article>
</template>
