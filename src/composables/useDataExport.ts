import { ref } from 'vue'
import { DataExportService } from '@/services/DataExportService'
import { handleAsync } from '@/utils/handleAsync'

function triggerJsonDownload(payload: object, filename: string): void {
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

function buildExportFilename(): string {
  const today = new Date().toISOString().split('T')[0]
  return `track-gainz-export-${today}.json`
}

export function useDataExport() {
  const isExporting = ref(false)

  const exportData = async (): Promise<void> => {
    await handleAsync(
      async () => {
        const service = new DataExportService()
        const payload = await service.export()
        triggerJsonDownload(payload, buildExportFilename())
      },
      {
        isLoading: isExporting,
        successMessage: 'Data exported successfully',
        errorMessage: 'Failed to export data',
      },
    )
  }

  return { exportData, isExporting }
}
