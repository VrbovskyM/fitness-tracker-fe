<template>
  <Modal modal-id="import-data" modal-class="max-w-md w-full mx-4">
    <!-- Header -->
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 bg-danger rounded-md flex items-center justify-center flex-shrink-0">
        <WarningIcon class-name="w-5 h-5 text-on-accent" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-primary">Import Data</h3>
        <p class="text-sm text-muted">Restore from a backup file</p>
      </div>
    </div>

    <!-- Warning block -->
    <div class="bg-danger-muted border border-danger-subtle rounded-md p-3 mb-5">
      <div class="flex items-start gap-2">
        <WarningIcon class-name="w-4 h-4 text-danger mt-0.5 flex-shrink-0" />
        <div class="space-y-1">
          <p class="text-danger text-xs font-medium">This will overwrite all current data</p>
          <p class="text-danger text-xs opacity-80">
            All training plans, exercises, and progress history will be permanently replaced with
            the contents of the imported file. This cannot be undone.
          </p>
        </div>
      </div>
    </div>

    <!-- File picker -->
    <div class="mb-5">
      <label
        class="flex items-center gap-3 p-3 rounded-md border border-subtle bg-main cursor-pointer hover:border-default transition-colors"
      >
        <div
          class="w-8 h-8 bg-accent-subtle rounded-md flex items-center justify-center flex-shrink-0"
        >
          <UploadIcon class-name="w-4 h-4 text-accent" />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-xs font-medium text-primary">
            {{ selectedFile ? selectedFile.name : 'Choose backup file' }}
          </p>
          <p class="text-xs text-muted">
            {{ selectedFile ? formatFileSize(selectedFile.size) : 'JSON files only' }}
          </p>
        </div>
        <input
          ref="fileInput"
          type="file"
          accept=".json,application/json"
          class="sr-only"
          @change="handleFileChange"
        />
      </label>
    </div>

    <!-- Action buttons -->
    <div class="flex gap-3">
      <AppButton variant="secondary" intent="neutral" class="flex-1" @click="handleCancel">
        Cancel
      </AppButton>
      <AppButton
        variant="primary"
        intent="danger"
        class="flex-1"
        :disabled="!selectedFile || isImporting"
        @click="importData"
      >
        {{ isImporting ? 'Importing...' : 'Import Data' }}
      </AppButton>
    </div>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref } from 'vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import { WarningIcon, UploadIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore'

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { selectedFile, isImporting, importData, resetFile } = useDataImport()

// ======================
// REACTIVE STATE
// ======================
const fileInput = ref<HTMLInputElement | null>(null)

// ======================
// METHODS
// ======================
function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  selectedFile.value = input.files?.[0] ?? null
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function handleCancel() {
  resetFile()
  if (fileInput.value) fileInput.value.value = ''
  modalStore.close('import-data')
}
</script>
