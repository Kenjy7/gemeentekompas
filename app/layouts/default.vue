<script setup lang="ts">
const NAV = [
  { to: "/", label: "Ranglijst" },
  { to: "/budget", label: "Waar kan ik kopen?" },
  { to: "/vergelijk", label: "Vergelijk" },
  { to: "/over", label: "Over de data" },
];

const { data: meta } = await useFetch("/api/meta");
</script>

<template>
  <div class="flex min-h-dvh flex-col antialiased">
    <div class="flex h-1" aria-hidden="true">
      <span class="flex-1 bg-black" />
      <span class="flex-1 bg-[#fdda24]" />
      <span class="flex-1 bg-[#ef3340]" />
    </div>
    <header class="border-line bg-card border-b">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <NuxtLink to="/" class="text-lg font-semibold tracking-tight">
          Gemeente<span class="text-accent">kompas</span>
        </NuxtLink>
        <nav aria-label="Hoofdmenu" class="text-muted flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <NuxtLink
            v-for="n in NAV"
            :key="n.to"
            :to="n.to"
            class="hover:text-ink"
            exact-active-class="text-ink font-medium"
          >
            {{ n.label }}
          </NuxtLink>
        </nav>
      </div>
    </header>
    <div v-if="meta?.sample" class="bg-accent-soft text-ink border-line border-b px-4 py-2 text-center text-sm">
      Voorbeeldmodus: {{ meta.count }} gemeenten. Voer <code class="font-mono">pnpm data</code> uit om alle 565
      Belgische gemeenten van Statbel op te halen.
    </div>
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <slot />
    </main>
    <footer class="border-line text-muted border-t">
      <div class="mx-auto max-w-6xl px-4 py-6 text-xs sm:px-6">
        Bron: Statbel (Algemene Directie Statistiek), open data onder licentie CC BY 4.0. Bewerking en visualisatie:
        Gemeentekompas. Gegevens opgehaald op {{ meta?.generatedAt }}.
        <NuxtLink to="/over" class="underline">Over de data</NuxtLink>
      </div>
    </footer>
  </div>
</template>
