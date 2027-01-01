<template>
  <div
    class="grid grid-cols-[auto_auto_auto] place-content-center gap-1"
    :class="{ 'glowing-dots w-11 h-12 shrink-0 text-accent-subtle hover:text-primary': glow }"
  >
    <span
      v-for="dot in 6"
      :key="dot"
      class="bg-current rounded-full"
      :class="glow ? 'size-1.5' : 'size-1'"
    />
  </div>
</template>

<script setup lang="ts">
// ======================
// PROPS
// ======================
withDefaults(defineProps<{ glow?: boolean }>(), { glow: false })
</script>

<style scoped>
.glowing-dots {
  filter: drop-shadow(0 0 3px var(--accent-primary-stats))
    drop-shadow(0 0 7px var(--accent-primary-stats));
}
</style>
