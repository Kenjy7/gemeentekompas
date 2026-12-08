<script setup lang="ts">
useHead({ titleTemplate: (title?: string) => (title ? `${title} · Gemeentekompas` : "Gemeentekompas") });
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
