<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="space-y-2">
    <template v-if="isLoading">
      <ExerciseTemplateSkeleton />
    </template>
    <div
      v-for="exerciseTemplate in filteredExerciseTemplates"
      :key="exerciseTemplate.id"
      class="gradient-surface-br backdrop-blur-sm rounded-md p-2 border border-muted shadow-sm hover:shadow-md transition-all duration-200 hover:border-subtle cursor-pointer"
      @click="
        !managingExercise
          ? $router.push(`/exercise-template/${exerciseTemplate.id}`)
          : emit('exercise-selected', exerciseTemplate)
      "
    >
      <div class="flex items-center gap-3">
        <!-- Template Icon -->
        <ExerciseImage
          :image-src="exerciseTemplate.imageSrc"
          :name="exerciseTemplate.name"
        />

        <!-- Template Info -->
        <div class="flex-1 min-w-0">
          <h3 class="font-medium text-primary text-sm mb-1">
            {{ exerciseTemplate.name.replace(/\b\w/g, (c) => c.toUpperCase()) }}
          </h3>

          <!-- Target Muscles as Pills -->
          <div class="flex flex-wrap gap-1 mb-1">
            <AppPill
              v-for="muscle in exerciseTemplate.targetMuscles?.slice(0, 3) || []"
              :key="`muscle${Date.now()}${muscle}`"
              :variant="managingExercise ? 'primary' : 'default'"
              size="xs"
            >
              {{ muscle }}
            </AppPill>
            <AppPill
              v-if="exerciseTemplate.targetMuscles && exerciseTemplate.targetMuscles.length > 3"
              variant="gray"
              size="xs"
            >
              +{{ exerciseTemplate.targetMuscles ? exerciseTemplate.targetMuscles.length - 3 : 0 }}
            </AppPill>
            <AppPill
              v-for="muscle in exerciseTemplate.secondaryMuscles?.slice(0, 3) || []"
              :key="`muscle${Date.now()}${muscle}`"
              variant="gray"
              size="xs"
            >
              {{ muscle }}
            </AppPill>
            <AppPill
              v-if="
                exerciseTemplate.secondaryMuscles && exerciseTemplate.secondaryMuscles.length > 3
              "
              variant="gray"
              size="xs"
            >
              +{{
                exerciseTemplate.secondaryMuscles ? exerciseTemplate.secondaryMuscles.length - 3 : 0
              }}
            </AppPill>
          </div>
        </div>

        <!-- Action Button -->
        <button
          :ref="(el) => setMenuButtonRef(el as HTMLElement | null, String(exerciseTemplate.id))"
          @click.stop="togglePopup(String(exerciseTemplate.id), $event)"
          class="w-8 h-10 flex items-center justify-center text-muted hover:text-secondary hover:bg-hover rounded-md transition-all duration-200"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
            />
          </svg>
        </button>
        <PopupMenu
          :popup-id="`popup-${exerciseTemplate.id}`"
          :trigger-element="menuButtons[exerciseTemplate.id]"
          position="bottom-right"
        >
          <PopupItem
            :label="exerciseTemplate.isCustom ? 'Edit Exercise' : 'Create Custom Copy'"
            @click="handleEditExerciseTemplate(exerciseTemplate)"
          >
            <template #icon>
              <EditIcon />
            </template>
          </PopupItem>

          <PopupDivider />

          <PopupItem
            label="Delete Exercise"
            variant="danger"
            @click="
              ((exerciseTemplateToEdit = exerciseTemplate),
              modalStore.open(`delete-exercise-template-${exerciseTemplate.id}`))
            "
          >
            <template #icon>
              <DeleteIcon />
            </template>
          </PopupItem>
        </PopupMenu>
      </div>
    </div>
    <Pagination
      :pagination="pagination"
      @go-to-page="goToPage"
      @change-page-size="changePageSize"
    />
  </div>
  <div class="z-30 fixed bottom-20 right-6">
    <AppButton
      :variant="managingExercise ? 'primary' : 'primary'"
      :intent="managingExercise ? 'secondary' : 'default'"
      class="w-12 h-12 rounded-full shadow-lg hover:shadow-xl !p-0 flex items-center justify-center"
      @click="modalStore.open('create-exerciseTemplate')"
    >
      <PlusIcon class="w-6 h-6" />
    </AppButton>
  </div>

  <!-- Empty State -->
  <EmptyState
    v-if="filteredExerciseTemplates.length === 0 && !isLoading"
    :icon="LightBulb"
    title="No exercise templates found"
    description="Try adjusting your filters"
  />
  <ManageExerciseTemplateForm
    :exerciseTemplate="exerciseTemplateToEdit"
    :modalId="`create-exercise-template-${exerciseTemplateToEdit?.id}`"
    @push-exercise-template="pushExerciseTemplate"
  />

  <ManageExerciseTemplateForm @push-exercise-template="pushExerciseTemplate" />

  <ExerciseTemplateDelete
    :exerciseTemplate="exerciseTemplateToEdit"
    :modalId="`delete-exercise-template-${exerciseTemplateToEdit?.id}`"
    @pop-exercise-template="popExerciseTemplate"
  />
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, watch, onMounted, inject } from 'vue'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService.ts'
import LightBulb from '@/components/icons/LightBulb.vue'
import type { Muscle } from '@/models/MuscleModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { usePopupStore } from '@/stores/popupStore.ts'
import type { Equipment } from '@/models/EquipmentModel.ts'
import type { BodyPart } from '@/models/BodyPartModel.ts'
import type { PaginationInfo, TypeFilter } from '@/types'
import type { Exercise } from '@/models/ExerciseModel.ts'
import { handleAsync } from '@/utils/handleAsync.ts'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppPill from '@/components/ui/base/AppPill.vue'
import ExerciseImage from '@/components/domain/exercise/ExerciseImage.vue'
import Pagination from '@/components/ui/interaction/Pagination.vue'
import PopupMenu from '@/components/ui/interaction/PopupMenu.vue'
import PopupItem from '@/components/ui/interaction/PopupItem.vue'
import PopupDivider from '@/components/ui/interaction/PopupDivider.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import DeleteIcon from '@/components/icons/DeleteIcon.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import EmptyState from '@/components/ui/feedback/EmptyState.vue'
import ManageExerciseTemplateForm from '@/components/domain/exerciseTemplate/ManageExerciseTemplateForm.vue'
import ExerciseTemplateDelete from '@/components/domain/exerciseTemplate/ExerciseTemplateDelete.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  activeTab: 'templates' | 'workouts'
  searchQuery?: string
  typeFilter?: TypeFilter
  equipmentFilters?: Equipment[]
  bodyPartFilters?: BodyPart[]
  targetMuscleFilters?: Muscle[]
  secondaryMuscleFilters?: Muscle[]
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  searchQuery: '',
  typeFilter: 'all',
  equipmentFilters: () => [],
  bodyPartFilters: () => [],
  targetMuscleFilters: () => [],
  secondaryMuscleFilters: () => [],
})

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'exercise-selected': [exercise: ExerciseTemplate]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const exerciseTemplatesService = new ExerciseTemplateService()
const modalStore = useModalStore()
const popupStore = usePopupStore()

// ======================
// PROVIDE / INJECT
// ======================
const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)

// ======================
// REACTIVE STATE
// ======================
const menuButtons = ref<Record<string, HTMLElement>>({})
const exerciseTemplateToEdit = ref<ExerciseTemplate | null>(null)
const isLoading = ref<boolean>(true)
const filteredExerciseTemplates = ref<ExerciseTemplate[]>([])
const currentPage = ref<number>(1)
const pagination = ref<PaginationInfo>({
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
})

// ======================
// METHODS
// ======================
function handleEditExerciseTemplate(exerciseTemplate: ExerciseTemplate) {
  exerciseTemplateToEdit.value = { ...exerciseTemplate }
  modalStore.open(`create-exercise-template-${exerciseTemplate.id}`)
}

const setMenuButtonRef = (el: HTMLElement | null, id: string) => {
  if (el) {
    menuButtons.value[id] = el
  } else {
    delete menuButtons.value[id]
  }
}

// Function to toggle popup with proper trigger element
const togglePopup = (id: string, event: Event) => {
  event.stopPropagation()
  popupStore.toggle(`popup-${id}`)
}

const filters = computed(() => ({
  searchQuery: props.searchQuery,
  typeFilter: props.typeFilter,
  equipmentFilters: props.equipmentFilters,
  bodyPartFilters: props.bodyPartFilters,
  targetMuscleFilters: props.targetMuscleFilters,
  secondaryMuscleFilters: props.secondaryMuscleFilters,
}))

const loadExercises = async (page: number = 1): Promise<void> => {
  if (props.activeTab !== 'templates') return
  await handleAsync(
    async () => {
      const result = await exerciseTemplatesService.getPaginated(filters.value, {
        page,
        pageSize: pagination.value.pageSize,
      })

      filteredExerciseTemplates.value = result.data
      pagination.value = result.pagination
      currentPage.value = page
    },
    {
      isLoading,
      onError: async (err) => {
        filteredExerciseTemplates.value = []
        pagination.value = {
          page: 1,
          pageSize: pagination.value.pageSize,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
        }
      },
      errorMessage: 'Failed to load exercise',
    },
  )
}

// Navigation functions
const goToPage = (page: number): void => {
  if (page >= 1 && page <= pagination.value.totalPages && page !== currentPage.value) {
    loadExercises(page)
  }
}

const resetToFirstPage = (): void => {
  loadExercises(1)
}

const changePageSize = (pageSize: number): void => {
  pagination.value.pageSize = pageSize
  resetToFirstPage()
}

// Watch for filter changes
watch(
  () => filters.value,
  () => {
    resetToFirstPage()
  },
  { deep: true },
)

watch(
  () => props.activeTab,
  (newTab) => {
    if (newTab === 'templates') {
      resetToFirstPage()
    }
  },
)

// Initial load
onMounted(() => {
  loadExercises(1)
})

function pushExerciseTemplate(exerciseTemplate: ExerciseTemplate): void {
  const templates = filteredExerciseTemplates.value
  const index = templates.findIndex((template) => template.uid === exerciseTemplate.uid)
  if (index !== -1) templates[index] = exerciseTemplate
  else if (props.typeFilter !== 'system') templates.push(exerciseTemplate)
  emit('exercise-selected', exerciseTemplate)
}
function popExerciseTemplate(id: number) {
  filteredExerciseTemplates.value = filteredExerciseTemplates.value.filter((et) => et.id !== id)
}
</script>
