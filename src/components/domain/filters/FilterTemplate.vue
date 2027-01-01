<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="mb-2">
    <!-- Header -->
    <div class="mb-2 flex justify-between">
      <button
        :aria-expanded="props.showFilters"
        @click="props.toggleFilters"
        class="flex items-center gap-2 text-xs text-muted hover:text-secondary transition-all"
      >
        <svg
          class="w-3 h-3 motion-safe:transition-transform motion-safe:duration-200"
          :class="{ 'rotate-90': props.showFilters }"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 5l7 7-7 7"
          ></path>
        </svg>
        <span>{{ props.title }}</span>
        <span class="text-[10px] text-subtle">({{ props.selectedItems.length }} selected)</span>
      </button>
      <button
        @click="props.clearSelection"
        :class="[
          'text-xs transition-colors',
          isExercisePicker
            ? 'text-accent-secondary hover:text-accent-secondary-hover'
            : 'text-accent hover:text-accent-hover',
          { 'opacity-50 cursor-not-allowed': !props.selectedItems.length },
        ]"
        :disabled="!props.selectedItems.length"
      >
        Clear
      </button>
    </div>

    <Transition name="expand">
      <div v-if="props.showFilters">
        <div>
          <!-- Search Bar -->
          <div v-if="props.showSearch" class="relative mb-2">
            <AppInput
              :modelValue="props.searchQuery"
              @update:modelValue="$emit('update:searchQuery', $event)"
              type="text"
              :placeholder="props.searchPlaceholder"
              size="md"
              borderStyle="none"
              background="surface"
              class="w-full text-xs"
            />
            <svg
              class="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-muted pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              ></path>
            </svg>
          </div>

          <!-- Filter Items -->
          <div class="flex flex-wrap gap-1">
            <button
              v-for="item in props.filteredItems"
              :key="item[props.itemKey]"
              @click="props.toggleItem(item)"
              class="px-2 py-1 rounded-full text-xs font-medium transition-colors"
              :class="
                props.isItemSelected(item[props.itemKey])
                  ? isExercisePicker
                    ? 'bg-accent-secondary text-on-accent'
                    : 'bg-accent text-on-accent'
                  : 'bg-surface text-secondary hover:bg-hover'
              "
            >
              {{ item[props.displayProperty] }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { inject } from 'vue'
import AppInput from '@/components/ui/base/AppInput.vue'

// ======================
// PROVIDE / INJECT
// ======================
const isExercisePicker = inject('isExercisePicker', false)

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  title?: string
  itemKey?: string
  displayProperty?: string
  showSearch?: boolean
  searchPlaceholder?: string
  showFilters: boolean
  selectedItems: any[]
  searchQuery: string
  filteredItems: any[]
  toggleFilters: () => void
  clearSelection: () => void
  isItemSelected: (id: number) => boolean
  toggleItem: (item: any) => void
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  itemKey: 'id',
  displayProperty: 'name',
  showSearch: true,
  searchPlaceholder: 'Search...',
  showFilters: true,
  selectedItems: () => [],
  searchQuery: '',
  filteredItems: () => [],
  toggleFilters: () => {},
  clearSelection: () => {},
  isItemSelected: () => false,
  toggleItem: () => {},
})

// ======================
// EMITS
// ======================
const emit = defineEmits(['update:searchQuery'])
</script>
