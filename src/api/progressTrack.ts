// API service for progress tracking
export interface UpdateProgressData {
  id: string | number
  weight: number
  reps: number
  note: string
}

export interface ProgressApiResponse {
  success: boolean
  message?: string
  data?: any
}

export const progressApi = {
  async updateProgress(data: UpdateProgressData): Promise<ProgressApiResponse> {
    try {
      // Replace with your actual backend URL
      const response = await fetch(`/api/progress/${data.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          // Add authorization headers if needed
          // 'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          weight: data.weight,
          reps: data.reps,
          note: data.note
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      return { success: true, data: result }
      
    } catch (error) {
      console.error('API Error:', error)
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      }
    }
  }
}
