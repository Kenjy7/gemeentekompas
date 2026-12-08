<script setup lang="ts">
useHead({ title: "Waar kan ik kopen?" });
const { data } = await useFetch("/api/overview");
</script>

<template>
  <div v-if="data" class="space-y-8">
    <header class="max-w-3xl space-y-2">
      <h1 class="text-4xl font-semibold tracking-tight">Waar kan ik kopen?</h1>
      <p class="text-muted text-lg">
        Kies een budget en zie in welke gemeenten de helft van de verkochte woningen in {{ data.immoYear }} goedkoper
        was. Een mediaan is een middenwaarde: er zijn altijd duurdere en goedkopere woningen.
      </p>
    </header>
    <BudgetFinder :rows="data.summaries" :year="data.immoYear" :regions="data.regions" />
  </div>
</template>
