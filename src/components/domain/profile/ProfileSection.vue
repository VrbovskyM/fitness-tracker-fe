<template>
  <section class="gradient-surface-br rounded-md border border-muted">
    <button
      type="button"
      class="flex w-full items-center gap-3 p-4 cursor-pointer text-sm font-medium text-primary"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <span class="w-1.5 h-1.5 rounded-full bg-accent-secondary-stats"></span>
      {{ title }}
      <ChevronDownIcon
        class-name="ml-auto w-4 h-4 text-muted motion-safe:transition-transform motion-safe:duration-200"
        :class="{ 'rotate-180': expanded }"
      />
    </button>
    <div
      class="grid motion-safe:transition-[grid-template-rows] motion-safe:duration-200"
      :class="expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
      :inert="expanded ? undefined : true"
    >
      <div class="overflow-hidden">
        <div class="px-4 pb-4">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// ======================
// PROPS
// ======================
defineProps<{ title: string }>()

// ======================
// REACTIVE STATE
// ======================
const expanded = ref(true)
</script>
