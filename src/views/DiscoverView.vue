<template>
    <div class="h-full flex flex-col bg-gray-900">

        <!-- Search and Filters -->
        <div class=" py-4 space-y-4">
            <!-- Search Bar -->
            <div class="relative">
                <input v-model="searchQuery"
                    class="w-full bg-gray-700 text-white rounded-lg px-4 py-3 pl-12 border border-gray-600 focus:border-blue-500 focus:outline-none"
                    placeholder="Search exercises..." />
                <SearchIcon class-name="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>

            <!-- Muscle Group Filters -->
            <div class="space-y-2">
                <div class="flex items-center justify-between">
                    <label class="text-sm font-medium text-gray-300">Filter by Muscle Group</label>
                    <button v-if="selectedMuscles.length > 0" @click="clearFilters" :class="[
                        'text-xs transition-colors',
                        getSecondaryButtonColors('blue').replace('bg-blue-500/10', '').replace('border border-blue-500/30', '')
                    ]">
                        Clear filters
                    </button>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button v-for="muscle in availableMuscles" :key="muscle" @click="toggleMuscleFilter(muscle)" :class="[
                        'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                        selectedMuscles.includes(muscle)
                            ? getPrimaryButtonColors('blue').replace('px-4 py-3', '').replace('rounded-lg', 'rounded-full').replace('font-medium text-sm', 'text-xs font-medium')
                            : getSecondaryButtonColors('gray').replace('px-4 py-3', 'px-3 py-1').replace('rounded-lg', 'rounded-full').replace('font-medium text-sm', 'text-xs font-medium')
                    ]">
                        {{ muscle }}
                    </button>
                </div>
            </div>

            <!-- Create ExerciseTemplate Button -->
            <button @click="showCreateModal = true" :class="[
                'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
                getSecondaryButtonColors('purple')
            ]">
                <PlusIcon class-name="w-4 h-4" />
                Create Custom ExerciseTemplate
            </button>
        </div>

        <!-- Content -->
        <div class="flex-1 pb-6">
            <!-- ExerciseTemplate Grid -->
            <div class="grid grid-cols-1 gap-4">
                <div v-for="exerciseTemplate in filteredExercises" :key="exerciseTemplate.id"
                    class="bg-gray-800/40 rounded-lg border border-gray-700/50 p-4 hover:bg-gray-800/60 transition-colors">
                    <div class="flex items-center gap-4">
                        <ExerciseImage :image-url="exerciseTemplate.imageUrl" :name="exerciseTemplate.name" size="medium" />
                        <div class="flex-1">
                            <h3 class="text-white font-medium">{{ exerciseTemplate.name }}</h3>
                            <p class="text-gray-400 text-sm">{{ exerciseTemplate.description || 'System Exercise' }}</p>
                            <div v-if="exerciseTemplate.muscleGroups?.length" class="flex flex-wrap gap-1 mt-2">
                                <span v-for="muscle in exerciseTemplate.muscleGroups" :key="muscle.id"
                                    class="px-2 py-1 bg-blue-900/30 text-blue-300 rounded-full text-xs">
                                    {{ muscle.name }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Empty State -->
            <div v-if="filteredExercises.length === 0" class="text-center py-12">
                <DiscoverIcon class-name="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 class="text-lg font-semibold text-gray-400 mb-2">No exercises found</h3>
                <p class="text-gray-500 text-sm">Try adjusting your search terms</p>
            </div>
        </div>

        <!-- Create Exercise Modal -->
        <Modal :is-open="showCreateModal" @close="showCreateModal = false" modal-class="max-w-lg w-full mx-4">
            <CreateExerciseTemplateForm @save="handleCreateExercise" @cancel="showCreateModal = false" />
        </Modal>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import ExerciseImage from '@/components/ui/domain/exercise/ExerciseImage.vue'
import CreateExerciseTemplateForm from '@/components/forms/exercise/CreateExerciseTemplateForm.vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import { SearchIcon, DiscoverIcon, PlusIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts';
const searchQuery = ref('')
const selectedMuscles = ref<string[]>([])
const showCreateModal = ref(false)
const { getPrimaryButtonColors, getSecondaryButtonColors } = useTheme()

// Available muscle groups for filtering
const availableMuscles = muscleGroups.map(mg => mg.name)

// Mock exercises data
const exercises = ref<ExerciseTemplate[]>(mockData.exercises)

const filteredExercises = computed(() => {
    let filtered = exercises.value

    // Filter by search query
    if (searchQuery.value) {
        filtered = filtered.filter(exerciseTemplate =>
          exerciseTemplate.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
          exerciseTemplate.description?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
          exerciseTemplate.muscleGroups?.some(muscle =>
                muscle.name.toLowerCase().includes(searchQuery.value.toLowerCase())
            )
        )
    }

    // Filter by selected muscle groups
    if (selectedMuscles.value.length > 0) {
        filtered = filtered.filter(exerciseTemplate =>
          exerciseTemplate.muscleGroups?.some(muscle =>
                selectedMuscles.value.includes(muscle.name)
            )
        )
    }

    return filtered
})

const toggleMuscleFilter = (muscle: string) => {
    const index = selectedMuscles.value.indexOf(muscle)
    if (index > -1) {
        selectedMuscles.value.splice(index, 1)
    } else {
        selectedMuscles.value.push(muscle)
    }
}

const clearFilters = () => {
    selectedMuscles.value = []
}

const handleCreateExercise = (newExercise: Partial<ExerciseTemplate>) => {
    // Add the new exerciseTemplate to the exercises list
    exercises.value.unshift({
        ...newExercise,
        id: Date.now(),
        user: mockData.users[0] // Use first mock user
    } as ExerciseTemplate)

    console.log('New Exercise Template created:', newExercise)
    showCreateModal.value = false
}
</script>
