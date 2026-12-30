import { defineStore } from 'pinia'

export interface IWorkoutInputs {
  weight: string | number
  reps: string | number
  note: string
}

interface IWorkoutDraft extends Partial<IWorkoutInputs> {
  updatedAt: number
}

const draftLifetime = 24 * 60 * 60 * 1000

function numericValue(value: string | number): number | undefined {
  return value === '' ? undefined : Number(value)
}

export const useWorkoutDraftStore = defineStore('workout-drafts', {
  state: () => ({
    drafts: {} as Record<number, IWorkoutDraft>,
  }),
  actions: {
    getDraft(id: number): IWorkoutDraft | undefined {
      const draft = this.drafts[id]
      if (draft && Date.now() - draft.updatedAt < draftLifetime) return draft
    },
    setDraft(id: number, inputs: IWorkoutInputs, saved: IWorkoutInputs): void {
      const changes: Partial<IWorkoutInputs> = {}
      for (const field of ['weight', 'reps'] as const) {
        if (numericValue(inputs[field]) !== numericValue(saved[field])) {
          changes[field] = inputs[field]
        }
      }
      if (inputs.note !== saved.note) changes.note = inputs.note
      if (!Object.keys(changes).length) {
        this.clearDraft(id)
        return
      }
      this.drafts[id] = { ...changes, updatedAt: Date.now() }
    },
    clearDraft(id: number): void {
      delete this.drafts[id]
    },
    clearExpiredDrafts(): void {
      for (const id of Object.keys(this.drafts).map(Number)) {
        if (!this.getDraft(id)) this.clearDraft(id)
      }
    },
  },
  persist: { storage: localStorage },
})
