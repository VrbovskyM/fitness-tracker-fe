import { ref } from 'vue'
import { DataImportService } from '@/services/DataImportService'
import { useWorkoutDraftStore } from '@/stores/workoutDraftStore'
import { useModalStore } from '@/stores/modalStore'
import { useFlashStore } from '@/stores/flashStore'
import { handleAsync } from '@/utils/handleAsync'

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

export function useDataImport() {
  const isImporting = ref(false)
  const selectedFile = ref<File | null>(null)

  const modalStore = useModalStore()
  const flashStore = useFlashStore()

  const importData = async (): Promise<void> => {
    if (!selectedFile.value) return

    const service = new DataImportService()

    await handleAsync(
      async () => {
        const text = await readFileAsText(selectedFile.value!)

        let parsed: unknown
        try {
          parsed = JSON.parse(text)
        } catch {
          throw new Error('Invalid file format — could not parse JSON')
        }

        const validated = service.validate(parsed)
        await service.import(validated)
        useWorkoutDraftStore().$reset()

        modalStore.close('import-data')
        flashStore.success('Data imported successfully — reloading...')

        setTimeout(() => window.location.reload(), 1200)
      },
      {
        isLoading: isImporting,
        errorMessage: 'Import failed',
      },
    )
  }

  const resetFile = () => {
    selectedFile.value = null
  }

  return { selectedFile, isImporting, importData, resetFile }
}
