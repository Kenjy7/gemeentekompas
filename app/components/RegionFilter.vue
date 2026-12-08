<script setup lang="ts">
defineProps<{ regions: { code: string; name: string }[] }>();
const region = defineModel<string>({ required: true });
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Filter op gewest">
    <button
      v-for="r in [{ code: 'all', name: 'Heel België' }, ...regions]"
      :key="r.code"
      type="button"
      :aria-pressed="region === r.code"
      :class="[
        'rounded-full border px-3 py-1',
        region === r.code ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-card text-muted hover:text-ink',
      ]"
      @click="region = r.code"
    >
      {{ r.name }}
    </button>
  </div>
</template>
