<script setup lang="ts">
export interface SearchItem {
  slug: string;
  name: string;
  sub: string;
}

const props = withDefaults(defineProps<{ items: SearchItem[]; placeholder?: string }>(), {
  placeholder: "Zoek een gemeente…",
});

const id = useId();
const q = ref("");
const active = ref(0);
const open = ref(false);

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const results = computed(() => {
  const n = norm(q.value.trim());
  if (!n) return [];
  const starts = props.items.filter((i) => norm(i.name).startsWith(n));
  const contains = props.items.filter((i) => !norm(i.name).startsWith(n) && norm(`${i.name} ${i.sub}`).includes(n));
  return [...starts, ...contains].slice(0, 8);
});

const activeId = computed(() => {
  const r = results.value[active.value];
  return r ? `${id}-${r.slug}` : undefined;
});

const go = (slug: string) => navigateTo(`/gemeente/${slug}`);

function onInput() {
  active.value = 0;
  open.value = true;
}

// Wait a moment so a click on a result still lands.
function onBlur() {
  setTimeout(() => (open.value = false), 120);
}

function onKeydown(e: KeyboardEvent) {
  const current = results.value[active.value];
  if (e.key === "ArrowDown") {
    e.preventDefault();
    active.value = Math.min(active.value + 1, results.value.length - 1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    active.value = Math.max(active.value - 1, 0);
  } else if (e.key === "Enter" && current) {
    go(current.slug);
  } else if (e.key === "Escape") {
    open.value = false;
  }
}
</script>

<template>
  <div class="relative">
    <label :for="id" class="sr-only">Zoek een gemeente</label>
    <IconSearch class="text-muted pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
    <input
      :id="id"
      v-model="q"
      role="combobox"
      :aria-expanded="open && results.length > 0"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="activeId"
      autocomplete="off"
      :placeholder="placeholder"
      class="border-line bg-card focus:border-accent w-full rounded-xl border py-3.5 pr-4 pl-12 text-base shadow-sm outline-none"
      @input="onInput"
      @focus="open = true"
      @blur="onBlur"
      @keydown="onKeydown"
    />
    <ul
      v-if="open && results.length > 0"
      :id="`${id}-list`"
      role="listbox"
      class="border-line bg-card absolute z-20 mt-2 w-full overflow-hidden rounded-xl border shadow-lg"
    >
      <li
        v-for="(r, i) in results"
        :id="`${id}-${r.slug}`"
        :key="r.slug"
        role="option"
        :aria-selected="i === active"
        :class="['flex cursor-pointer items-baseline justify-between gap-4 px-4 py-2.5', i === active && 'bg-accent-soft']"
        @mousedown.prevent="go(r.slug)"
        @mouseenter="active = i"
      >
        <span class="font-medium">{{ r.name }}</span>
        <span class="text-muted truncate text-xs">{{ r.sub }}</span>
      </li>
    </ul>
  </div>
</template>
