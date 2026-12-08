<script setup lang="ts">
useHead({ title: "Over de data" });
const { data: meta } = await useFetch("/api/meta");
</script>

<template>
  <article v-if="meta" class="max-w-3xl space-y-8">
    <header class="space-y-2">
      <h1 class="text-4xl font-semibold tracking-tight">Over de data</h1>
      <p class="text-muted text-lg">
        Alle cijfers komen uit de open data van Statbel, het Belgische statistiekbureau. Gemeentekompas haalt de
        bestanden op, rekent ze om en zet ze naast elkaar.
      </p>
    </header>

    <section class="space-y-3">
      <h2 class="text-xl font-semibold">Bronnen</h2>
      <ul class="border-line bg-card divide-line divide-y rounded-xl border">
        <li v-for="s in meta.sources" :key="s.key" class="p-4 text-sm">
            <a :href="s.url" class="font-medium hover:underline">
              {{ s.title }}
            </a>
            <div class="text-muted mt-0.5">
              {{ s.file }} · {{ s.period }}
            </div>
          </li>
      </ul>
      <p class="text-muted text-sm">
        Licentie: Creative Commons Naamsvermelding 4.0 (CC BY 4.0). Bron: Statbel (Algemene Directie Statistiek,
        Statistics Belgium). Opgehaald op {{ meta.generatedAt }}.
      </p>
    </section>

    <section class="space-y-3 text-sm leading-relaxed">
      <h2 class="text-xl font-semibold">Wat de cijfers betekenen</h2>
      <dl class="space-y-4">
        <div>
          <dt class="font-semibold">Inwoners en leeftijd</dt>
          <dd class="text-muted">
            De officiële bevolking op 1 januari. De mediaanleeftijd is de leeftijd waarbij de helft van de inwoners
            jonger is en de helft ouder.
          </dd>
        </div>
        <div>
          <dt class="font-semibold">Inkomen per inwoner ({{ meta.incomeYear }})</dt>
          <dd class="text-muted">
            Het totale netto belastbare inkomen uit de personenbelasting, gedeeld door het aantal inwoners. Het
            inkomen per aangifte deelt hetzelfde totaal door het aantal aangiftes (een koppel doet één gezamenlijke
            aangifte). Vrijgestelde inkomens zoals kindergeld en sommige uitkeringen tellen niet mee, en een gemiddelde
            wordt omhooggetrokken door hoge inkomens.
          </dd>
        </div>
        <div>
          <dt class="font-semibold">Vastgoedprijzen ({{ meta.immoYear }})</dt>
          <dd class="text-muted">
            De mediaanprijs van woningen die in dat jaar verkocht werden, volgens de aard in de verkoopakte. Statbel
            geeft pas een mediaan vanaf 16 verkopen met een geldige prijs. Kleine gemeenten hebben daarom soms geen
            prijs voor appartementen of villa's.
          </dd>
        </div>
        <div>
          <dt class="font-semibold">Huis in jaarinkomens</dt>
          <dd class="text-muted">
            De mediaanprijs van een huis gedeeld door het gemiddelde inkomen per aangifte. Een ruwe maat voor de
            verhouding tussen prijzen en inkomens in een gemeente, geen leencapaciteit.
          </dd>
        </div>
        <div>
          <dt class="font-semibold">Gemeentegrenzen</dt>
          <dd class="text-muted">
            De cijfers volgen de gemeenten zoals ze sinds de fusies van 1 januari 2025 bestaan (565 gemeenten). Statbel
            rekent oudere jaren terug naar die grenzen, zodat de reeksen vergelijkbaar blijven.
          </dd>
        </div>
      </dl>
    </section>

    <section class="space-y-2 text-sm">
      <h2 class="text-xl font-semibold">Zelf de data vernieuwen</h2>
      <p class="text-muted">
        Het script <code class="font-mono">scripts/fetch-statbel.mjs</code> downloadt de drie bestanden en maakt
        er één JSON-bestand van. Draai <code class="font-mono">pnpm data</code> en bouw de site opnieuw.
      </p>
    </section>
  </article>
</template>
