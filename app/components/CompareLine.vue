<script setup lang="ts">
// "Vlaams Gewest € 34.120 (−8%)" line under a stat card.
defineProps<{ label: string; value: string; diff: number | null }>();
</script>

<template>
  <div class="text-muted flex justify-between gap-2">
    <span>{{ label }}</span>
    <span class="font-mono tabular-nums">
      {{ value }}
      <span v-if="diff != null" class="ml-1.5">
        ({{ diff > 0 ? "+" : diff < 0 ? "−" : "±" }}{{ Math.abs(Math.round(diff)) }}%)
      </span>
    </span>
  </div>
</template>
