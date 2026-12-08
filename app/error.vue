<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const notFound = computed(() => props.error.statusCode === 404);
useHead({ title: notFound.value ? "Niet gevonden" : "Er ging iets mis" });
</script>

<template>
  <NuxtLayout>
    <div class="max-w-xl space-y-4">
      <h1 class="text-3xl font-semibold tracking-tight">
        {{ notFound ? "Deze pagina bestaat niet" : "Er ging iets mis" }}
      </h1>
      <p class="text-muted">
        {{ notFound ? "Misschien is de gemeente gefusioneerd of is de link verkeerd getypt." : error.message }}
      </p>
      <button type="button" class="text-accent hover:underline" @click="clearError({ redirect: '/' })">
        Terug naar de ranglijst
      </button>
    </div>
  </NuxtLayout>
</template>
