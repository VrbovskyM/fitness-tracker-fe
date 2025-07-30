/**
 * Composable for training plan reordering functionality
 * Manages drag-and-drop state and reordering logic for training plans
 */

import { ref } from 'vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel';
import { useDragAndDrop } from './useDragAndDrop'

export function useTrainingPlanReorder() {
  const isReorderMode = ref(false)
  const dragHandler = useDragAndDrop<TrainingPlan>()

  /**
   * Enable or disable reorder mode
   * @param enable - Whether to enable reorder mode
   */
  const setReorderMode = (enable: boolean) => {
    isReorderMode.value = enable
    console.log('Training plan reorder mode:', enable ? 'enabled' : 'disabled')
  }

  /**
   * Handle reordering of training plans
   * @param trainingPlans - Current array of training plans
   * @param fromIndex - Source index
   * @param toIndex - Target index
   * @returns Reordered array of training plans
   */
  const reorderTrainingPlans = (
    trainingPlans: TrainingPlan[],
    fromIndex: number,
    toIndex: number
  ): TrainingPlan[] => {
    if (fromIndex === toIndex) return trainingPlans

    const reordered = [...trainingPlans]
    const [movedPlan] = reordered.splice(fromIndex, 1)
    reordered.splice(toIndex, 0, movedPlan)

    console.log('Training plans reordered:', {
      from: fromIndex,
      to: toIndex,
      movedPlan: movedPlan.name
    })

    return reordered
  }

  /**
   * Handle drag start for training plan
   * @param event - Drag event
   * @param index - Index of the plan being dragged
   * @param plan - The training plan being dragged
   */
  const handleTrainingPlanDragStart = (event: DragEvent, index: number, plan: TrainingPlan) => {
    if (!isReorderMode.value) return
    dragHandler.handleDragStart(event, index, plan)
  }

  /**
   * Handle drop for training plan
   * @param event - Drag event
   * @param dropIndex - Index where the plan should be dropped
   * @param trainingPlans - Current array of training plans
   * @returns Reordered array of training plans
   */
  const handleTrainingPlanDrop = (
    event: DragEvent,
    dropIndex: number,
    trainingPlans: TrainingPlan[]
  ): TrainingPlan[] => {
    if (!isReorderMode.value) return trainingPlans
    return dragHandler.handleDrop(event, dropIndex, trainingPlans)
  }

  /**
   * Get CSS classes for training plan card based on reorder state
   * @param index - Index of the training plan
   * @param baseClasses - Base CSS classes
   * @returns Combined CSS classes
   */
  const getTrainingPlanClasses = (index: number, baseClasses: string = ''): string => {
    if (!isReorderMode.value) return baseClasses

    return dragHandler.getDragClasses(
      index,
      `${baseClasses} cursor-move`,
      'opacity-50 scale-95 rotate-1',
      'hover:shadow-lg hover:scale-[1.02]'
    )
  }

  /**
   * Check if a training plan is draggable
   * @returns True if in reorder mode
   */
  const isDraggable = (): boolean => {
    return isReorderMode.value
  }

  /**
   * Exit reorder mode
   */
  const exitReorderMode = () => {
    setReorderMode(false)
    dragHandler.handleDragEnd()
  }

  return {
    // State
    isReorderMode,
    draggedIndex: dragHandler.draggedIndex,
    draggedItem: dragHandler.draggedItem,

    // Methods
    setReorderMode,
    exitReorderMode,
    reorderTrainingPlans,
    
    // Event handlers
    handleTrainingPlanDragStart,
    handleTrainingPlanDrop,
    handleDragOver: dragHandler.handleDragOver,
    handleDragEnd: dragHandler.handleDragEnd,
    
    // Utilities
    getTrainingPlanClasses,
    isDraggable,
    isDragging: dragHandler.isDragging
  }
}
