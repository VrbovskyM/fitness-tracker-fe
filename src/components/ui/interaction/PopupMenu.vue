<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="popupStore.isOpen(popupId)"
        class="fixed inset-0 z-50"
        @click="popupStore.close(popupId)"
      >
        <div
          class="absolute bg-gray-800 border border-gray-700 rounded-md shadow-xl py-1 min-w-48"
          :style="menuPosition"
          @click.stop
        >
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed, provide } from 'vue'
import { usePopupStore } from '@/stores/popupStore.ts'

// ======================
// TYPES & INTERFACES
// ======================
type Position = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'

interface Props {
  popupId: string
  triggerElement?: Element | null
  position?: Position
  offset?: { x: number; y: number }
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  triggerElement: null,
  position: 'bottom-right',
  offset: () => ({ x: 0, y: 4 }),
})

// ======================
// COMPOSABLES & SERVICES
// ======================
const popupStore = usePopupStore()

// ======================
// PROVIDE / INJECT
// ======================
provide('popupId', props.popupId)

// ======================
// COMPUTED
// ======================
const menuPosition = computed(() => {
  if (!props.triggerElement) {
    return {
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
    }
  }

  const rect = props.triggerElement.getBoundingClientRect()
  const menuWidth = 192
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight

  let top,
    left,
    transform = 'none'

  switch (props.position) {
    case 'bottom-right':
      top = rect.bottom + props.offset.y
      left = rect.right - menuWidth + props.offset.x
      if (left < 0) {
        left = rect.left + props.offset.x
      }
      break
    case 'bottom-left':
      top = rect.bottom + props.offset.y
      left = rect.left + props.offset.x
      if (left + menuWidth > viewportWidth) {
        left = rect.right - menuWidth + props.offset.x
      }
      break
    case 'top-right':
      top = rect.top - props.offset.y
      left = rect.right - menuWidth + props.offset.x
      transform = 'translateY(-100%)'
      if (left < 0) {
        left = rect.left + props.offset.x
      }
      break
    case 'top-left':
      top = rect.top - props.offset.y
      left = rect.left + props.offset.x
      transform = 'translateY(-100%)'
      if (left + menuWidth > viewportWidth) {
        left = rect.right - menuWidth + props.offset.x
      }
      break
    default:
      top = rect.bottom + props.offset.y
      left = rect.right - menuWidth + props.offset.x
      if (left < 0) {
        left = rect.left + props.offset.x
      }
  }

  if (top + 200 > viewportHeight) {
    top = rect.top - props.offset.y
    transform = 'translateY(-100%)'
  }

  if (top < 0) {
    top = rect.bottom + props.offset.y
    transform = 'none'
  }

  return {
    top: `${top}px`,
    left: `${left}px`,
    transform,
  }
})
</script>

<style scoped>
/* Modal fade transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-active .absolute {
  transition: all 0.2s ease;
}

.modal-fade-leave-active .absolute {
  transition: all 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .absolute {
  opacity: 0;
  transform: scale(0.9);
}

.modal-fade-leave-to .absolute {
  opacity: 0;
  transform: scale(0.9);
}
</style>
