<script setup lang="ts">
// Price as a share of the budget. The width is data, so it is set inline.
const props = defineProps<{ value: number; max: number }>();
const width = computed(() => `${Math.min(100, (props.value / props.max) * 100)}%`);
</script>

<template>
  <div class="bg-paper mt-3 h-1.5 overflow-hidden rounded-full">
    <div class="bg-accent h-full rounded-full" :style="{ width }" />
  </div>
</template>
