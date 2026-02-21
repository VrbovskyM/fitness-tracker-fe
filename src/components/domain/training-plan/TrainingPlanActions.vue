<template>
  <!-- Dropdown Menu -->
  <PopupMenu :popup-id="popupId" :trigger-element="triggerElement" position="bottom-right">
    <PopupItem label="Edit" @click="$emit('edit')">
      <template #icon>
        <EditIcon />
      </template>
    </PopupItem>

    <PopupItem label="Reorder" @click="$emit('reorder')">
      <template #icon>
        <ReorderIcon />
      </template>
    </PopupItem>

    <PopupItem label="Edit Exercise Days" @click="$emit('edit-days')">
      <template #icon>
        <EditDaysIcon />
      </template>
    </PopupItem>

    <PopupDivider />

    <PopupItem label="Delete Training Plan" variant="danger" @click="$emit('delete-training-plan')">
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
import PopupMenu from '@/components/ui/interaction/PopupMenu.vue'
import PopupItem from '@/components/ui/interaction/PopupItem.vue'
import PopupDivider from '@/components/ui/interaction/PopupDivider.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import ReorderIcon from '@/components/icons/ReorderIcon.vue'
import EditDaysIcon from '@/components/icons/EditDaysIcon.vue'
import DeleteIcon from '@/components/icons/DeleteIcon.vue'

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
</script>
