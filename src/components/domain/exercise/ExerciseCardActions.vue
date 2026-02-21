<template>
  <PopupMenu :popup-id="popupId" :trigger-element="triggerElement" position="bottom-right">
    <PopupItem label="Edit Exercise" @click="$emit('edit')">
      <template #icon>
        <EditIcon />
      </template>
    </PopupItem>

    <PopupItem label="Change Color" @click="$emit('change-color')">
      <template #icon>
        <ColorIcon />
      </template>
    </PopupItem>

    <PopupItem label="Reorder Exercises" @click="$emit('toggle-reorder')">
      <template #icon>
        <ReorderIcon />
      </template>
    </PopupItem>

    <PopupDivider />

    <PopupItem
      label="Delete Exercise"
      variant="danger"
      @click="(modalStore.open('delete-exercise'), $emit('remove'))"
    >
      <template #icon>
        <DeleteIcon />
      </template>
    </PopupItem>
  </PopupMenu>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { useModalStore } from '@/stores/modalStore'
import PopupMenu from '@/components/ui/interaction/PopupMenu.vue'
import PopupItem from '@/components/ui/interaction/PopupItem.vue'
import PopupDivider from '@/components/ui/interaction/PopupDivider.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import DeleteIcon from '@/components/icons/DeleteIcon.vue'
import ReorderIcon from '@/components/icons/ReorderIcon.vue'
import ColorIcon from '@/components/icons/ColorIcon.vue'

// ======================
// COMPONENT OPTIONS
// ======================
defineOptions({ inheritAttrs: false })

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  popupId: string
  triggerElement: HTMLElement | null
}

// ======================
// PROPS
// ======================
defineProps<Props>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
</script>
