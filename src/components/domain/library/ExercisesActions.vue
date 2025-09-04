<template>
  <PopupMenu :popup-id="popupId" :trigger-element="triggerElement" position="bottom-right">
    <PopupItem label="Edit Exercise" @click="$emit('edit')">
      <template #icon>
        <EditIcon />
      </template>
    </PopupItem>

    <PopupDivider />

    <PopupItem label="Delete Exercise" variant="danger" @click="$emit('delete')">
      <template #icon>
        <DeleteIcon />
      </template>
    </PopupItem>
  </PopupMenu>
</template>

<script setup lang="ts">
import PopupMenu from '@/components/ui/interaction/PopupMenu.vue'
import PopupItem from '@/components/ui/interaction/PopupItem.vue'
import PopupDivider from '@/components/ui/interaction/PopupDivider.vue'
import EditIcon from '@/components/icons/EditIcon.vue'
import DeleteIcon from '@/components/icons/DeleteIcon.vue'

defineOptions({ inheritAttrs: false })

// ===== PROPS =====
defineProps<{
  popupId: string
  triggerElement: HTMLElement | null
}>()

// ===== EMITS =====
defineEmits<{
  edit: []
  delete: []
}>()
</script>
