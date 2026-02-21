<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="mb-2">
    <!-- Header -->
    <div class="mb-2 flex justify-between">
      <button
        @click="props.toggleFilters"
        class="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-300 transition-all"
      >
        <svg
          class="w-3 h-3 transition-transform duration-200"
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
        <span class="text-[10px] text-gray-500">({{ props.selectedItems.length }} selected)</span>
      </button>
      <button
        @click="props.clearSelection"
        :class="[
          'text-xs transition-colors',
          managingExercise
            ? 'text-purple-400 hover:text-purple-300'
            : 'text-blue-500 hover:text-blue-300',
          { 'opacity-50 cursor-not-allowed': !props.selectedItems.length },
        ]"
        :disabled="!props.selectedItems.length"
      >
        Clear
      </button>
    </div>

    <!-- Search Bar -->
    <div v-if="props.showFilters && props.showSearch" class="mb-2">
      <div class="relative">
        <input
          :value="props.searchQuery"
          @input="onInput"
          type="text"
          :placeholder="props.searchPlaceholder"
          class="w-full px-3 py-2 text-xs bg-gray-700/50 border border-gray-600/50 rounded-md text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        />
        <svg
          class="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400"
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
    </div>

    <!-- Filter Items -->
    <div v-if="props.showFilters" class="flex flex-wrap gap-1">
      <button
        v-for="item in props.filteredItems"
        :key="item[props.itemKey]"
        @click="props.toggleItem(item)"
        class="px-2 py-1 rounded-full text-xs font-medium transition-colors"
        :class="
          props.isItemSelected(item[props.itemKey])
            ? 'bg-blue-500 text-white'
            : 'bg-gray-700/50 text-gray-300 border-gray-600/50 hover:bg-gray-600/50'
        "
      >
        {{ item[props.displayProperty] }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { inject } from 'vue'
import type { Exercise } from '@/models/ExerciseModel.ts'

// ======================
// PROVIDE / INJECT
// ======================
const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)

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

// ======================
// METHODS
// ======================
function onInput(event: Event) {
  emit('update:searchQuery', (event.target as HTMLInputElement).value)
}
</script>
