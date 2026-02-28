<template>
  <!-- Compact Pagination -->
  <div
    ref="paginationRef"
    class="gradient-surface-br rounded-md border border-muted shadow-sm transition-all duration-300"
    v-if="pagination.totalPages > 1"
  >
    <!-- Mobile-first responsive layout -->
    <div class="p-3 space-y-3">
      <!-- Top row - Page info and page size -->
      <div class="flex items-center justify-between text-sm">
        <div class="flex items-center gap-1.5">
          <div
            :class="[
              'w-1.5 h-1.5 rounded-full',
              managingExercise ? 'bg-accent-secondary-stats' : 'bg-accent-stats',
            ]"
          ></div>
          <span class="font-medium text-primary">
            {{ pagination.page }} / {{ pagination.totalPages }}
          </span>
          <span class="text-muted text-xs"> ({{ pagination.total }} total) </span>
        </div>

        <!-- Page size selector -->
        <div class="flex items-center gap-2">
          <span class="text-xs text-muted hidden sm:inline">Show:</span>
          <div class="relative">
            <select
              v-model="pageSize"
              @change="changePageSize"
              class="appearance-none bg-main text-primary text-xs font-medium pl-2 pr-6 py-1 rounded-md border border-default focus:border-accent focus:outline-none transition-all cursor-pointer"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
            <div class="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg
                class="w-2.5 h-2.5 text-muted"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                ></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation section - responsive layout -->
      <div>
        <!-- Large screens: single row with prev/page numbers/next -->
        <div class="hidden min-[415px]:flex items-center justify-between gap-2">
          <!-- Previous button -->
          <button
            @click="goToPage(pagination.page - 1)"
            :disabled="!pagination.hasPrev"
            class="flex items-center gap-2 px-3 py-1.5 rounded-md transition-all duration-200 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="
              !pagination.hasPrev
                ? 'bg-surface text-muted border border-muted'
                : managingExercise
                  ? 'bg-accent-secondary-muted text-accent-secondary-stats border border-accent-secondary-subtle hover:border-accent-secondary'
                  : 'bg-accent-muted text-accent-stats border border-accent-subtle hover:border-accent'
            "
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              ></path>
            </svg>
            <span class="hidden sm:inline">Previous</span>
          </button>

          <!-- Page numbers - centered -->
          <div class="flex items-center gap-1">
            <template v-for="pageNum in compactVisiblePages" :key="pageNum">
              <button
                v-if="pageNum !== '...'"
                @click="goToPage(Number(pageNum))"
                class="w-8 h-8 rounded-md transition-all duration-200 font-medium text-xs flex items-center justify-center"
                :class="
                  pageNum === pagination.page
                    ? managingExercise
                      ? 'bg-accent-secondary text-on-accent border border-accent-secondary'
                      : 'bg-accent text-on-accent border border-accent'
                    : 'bg-surface text-secondary hover:bg-hover border border-muted'
                "
              >
                {{ pageNum }}
              </button>
              <span v-else class="px-1 text-subtle text-xs">…</span>
            </template>
          </div>

          <!-- Next button -->
          <button
            @click="goToPage(pagination.page + 1)"
            :disabled="!pagination.hasNext"
            class="flex items-center gap-2 px-3 py-1.5 rounded-md transition-all duration-200 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :class="
              !pagination.hasNext
                ? 'bg-surface text-muted border border-muted'
                : managingExercise
                  ? 'bg-accent-secondary-muted text-accent-secondary-stats border border-accent-secondary-subtle hover:border-accent-secondary'
                  : 'bg-accent-muted text-accent-stats border border-accent-subtle hover:border-accent'
            "
          >
            <span class="hidden sm:inline">Next</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              ></path>
            </svg>
          </button>
        </div>

        <!-- Small screens: page numbers on top row, buttons below -->
        <div class="min-[415px]:hidden space-y-2">
          <!-- Page numbers row - stretch to full width -->
          <div class="flex items-center justify-between gap-1">
            <template v-for="pageNum in compactVisiblePages" :key="pageNum">
              <button
                v-if="pageNum !== '...'"
                @click="goToPage(Number(pageNum))"
                class="w-8 h-8 rounded-md transition-all duration-200 font-medium text-xs flex items-center justify-center"
                :class="
                  pageNum === pagination.page
                    ? managingExercise
                      ? 'bg-accent-secondary text-on-accent border border-accent-secondary'
                      : 'bg-accent text-on-accent border border-accent'
                    : 'bg-surface text-secondary hover:bg-hover border border-muted'
                "
              >
                {{ pageNum }}
              </button>
              <span v-else class="px-1 text-subtle text-xs">…</span>
            </template>
          </div>

          <!-- Navigation buttons below page numbers -->
          <div class="flex items-center justify-center gap-2">
            <!-- Previous button -->
            <button
              @click="goToPage(pagination.page - 1)"
              :disabled="!pagination.hasPrev"
              class="flex items-center gap-2 px-3 py-1.5 rounded-md transition-all duration-200 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed flex-1 justify-center"
              :class="
                !pagination.hasPrev
                  ? 'bg-surface text-muted border border-muted'
                  : managingExercise
                    ? 'bg-accent-secondary-muted text-accent-secondary-stats border border-accent-secondary-subtle hover:border-accent-secondary'
                    : 'bg-accent-muted text-accent-stats border border-accent-subtle hover:border-accent'
              "
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 19l-7-7 7-7"
                ></path>
              </svg>
              <span>Previous</span>
            </button>

            <!-- Next button -->
            <button
              @click="goToPage(pagination.page + 1)"
              :disabled="!pagination.hasNext"
              class="flex items-center gap-2 px-3 py-1.5 rounded-md transition-all duration-200 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed flex-1 justify-center"
              :class="
                !pagination.hasNext
                  ? 'bg-surface text-muted border border-muted'
                  : managingExercise
                    ? 'bg-accent-secondary-muted text-accent-secondary-stats border border-accent-secondary-subtle hover:border-accent-secondary'
                    : 'bg-accent-muted text-accent-stats border border-accent-subtle hover:border-accent'
              "
            >
              <span>Next</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5l7 7-7 7"
                ></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Progress bar -->
      <div class="h-1 bg-elevated rounded-full overflow-hidden">
        <div
          :class="[
            'h-full transition-all duration-500 ease-out',
            managingExercise ? 'bg-accent-secondary-stats' : 'bg-accent-stats',
          ]"
          :style="{ width: `${(pagination.page / pagination.totalPages) * 100}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, inject } from 'vue'
import type { Exercise } from '@/models/ExerciseModel'
import type { PaginationInfo } from '@/types'

// ======================
// PROVIDE / INJECT
// ======================
const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  pagination: PaginationInfo
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emits = defineEmits<{
  goToPage: [page: number]
  changePageSize: [pageSize: number]
}>()

// ======================
// REACTIVE STATE
// ======================
const pageSize = ref(props.pagination.pageSize)
const paginationRef = ref<HTMLElement>()

// ======================
// COMPUTED
// ======================
const compactVisiblePages = computed(() => {
  const current = props.pagination.page
  const total = props.pagination.totalPages
  const pages: (number | string)[] = []

  if (total <= 5) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 3) {
      pages.push(1, 2, 3, '...', total)
    } else if (current >= total - 2) {
      pages.push(1, '...', total - 2, total - 1, total)
    } else {
      pages.push(1, '...', current - 1, current, current + 1, '...', total)
    }
  }

  return pages
})

// ======================
// METHODS
// ======================
const goToPage = (page: number) => {
  emits('goToPage', page)
  setTimeout(() => {
    const modalContent = paginationRef.value?.closest('[data-modal-content]')

    if (modalContent) {
      modalContent.scrollTo({ top: 310, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 250, behavior: 'smooth' })
    }
  }, 50)
}

const changePageSize = () => {
  emits('changePageSize', Number(pageSize.value))
}
</script>

<style scoped>
/* Remove spinner arrows from number inputs */
input[type='number'] {
  appearance: textfield;
  -moz-appearance: textfield;
}

input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
