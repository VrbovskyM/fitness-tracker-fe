import { ref, watch, type Ref } from 'vue'

interface SortableItem {
  id: number | string
  order?: number
}

interface UseSortableOptions<T extends SortableItem> {
  /** The source data from props */
  sourceData: () => T[]
  /** Callback when items are reordered */
  onReorder: (reorderedItems: T[]) => void
}

/**
 * Generic composable for handling sortable/draggable lists with vuedraggable
 * Automatically updates the order property based on new positions
 * 
 * @example
 * ```ts
 * const { localItems } = useSortable({
 *   sourceData: () => props.workouts,
 *   onReorder: (reorderedWorkouts) => emit('reorder-workouts', reorderedWorkouts)
 * })
 * ```
 */
export function useSortable<T extends SortableItem>(options: UseSortableOptions<T>) {
  const { sourceData, onReorder } = options

  // Local reactive copy for v-model
  const localItems: Ref<T[]> = ref([])

  // Watch for changes in source data and update local copy
  watch(sourceData, (newItems) => {
    localItems.value = [...newItems]
  }, { immediate: true })

  // Watch for changes in local items and emit reorder
  watch(localItems, (newItems, oldItems) => {
    // Only emit if we have items and they're different from source
    if (newItems.length === 0 || !oldItems) return
    
    const sourceItems = sourceData()
    const orderChanged = newItems.some((item, index) => 
      item.id !== sourceItems[index]?.id
    )

    if (orderChanged) {
      // Update order property based on new positions
      const updatedItems = newItems.map((item, index) => ({
        ...item,
        order: index
      }))

      onReorder(updatedItems)
    }
  })

  return {
    localItems
  }
}
