import { ref, computed } from 'vue'

export interface FilterItem {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string | number]: any
}

export function useFilterLogic<T extends FilterItem>(
  items: Ref<T[]>,
  options: {
    itemKey?: string
    displayProperty?: string
  } = {},
): {
  showFilters: Ref<boolean>
  selectedItems: Ref<T[]>
  searchQuery: Ref<string>
  filteredItems: ComputedRef<T[]>
  toggleFilters: () => void
  clearSelection: () => void
  isItemSelected: (itemId: number) => boolean
  toggleItem: (item: T) => void
} {
  const { itemKey = 'id', displayProperty = 'name' } = options

  const showFilters = ref(false)
  const selectedItems: Ref<T[]> = ref([])
  const searchQuery = ref('')

  const filteredItems = computed(() => {
    if (!searchQuery.value.trim()) {
      return items.value
    }

    const query = searchQuery.value.toLowerCase()
    return items.value.filter((item) => item[displayProperty]?.toLowerCase().includes(query))
  })

  const toggleFilters = () => {
    showFilters.value = !showFilters.value
  }

  const clearSelection = () => {
    selectedItems.value = []
  }

  const isItemSelected = (itemId: number) => {
    return selectedItems.value.some((item) => item[itemKey] === itemId)
  }

  const toggleItem = (item: T) => {
    const existingItem = selectedItems.value.find(
      (selectedItem) => selectedItem[itemKey] === item[itemKey],
    )

    if (existingItem) {
      selectedItems.value = selectedItems.value.filter(
        (selectedItem) => selectedItem[itemKey] !== item[itemKey],
      )
    } else {
      selectedItems.value.push(item)
    }
  }

  return {
    showFilters,
    selectedItems,
    searchQuery,
    filteredItems,
    toggleFilters,
    clearSelection,
    isItemSelected,
    toggleItem,
  }
}
