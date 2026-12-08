<script setup lang="ts">
defineProps<{ label: string; value: string; note?: string }>();
</script>

<template>
  <div class="border-line bg-card rounded-xl border p-4">
    <div class="text-muted text-xs font-medium">{{ label }}</div>
    <div class="mt-1 font-mono text-2xl font-semibold tabular-nums">{{ value }}</div>
    <div v-if="note" class="text-muted mt-0.5 text-xs">{{ note }}</div>
    <div v-if="$slots.default" class="mt-2 space-y-0.5 text-xs">
      <slot />
    </div>
  </div>
</template>
