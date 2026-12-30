import Fuse from 'fuse.js'
import { exerciseAliases } from '@/config/exerciseAliases'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import type { ExerciseFilters } from '@/types'

export function matchesExerciseFilters(
  template: ExerciseTemplate,
  filters: ExerciseFilters,
): boolean {
  function matches(values?: string[], selected?: { name: string }[]): boolean {
    if (!selected?.length) return true
    return selected.some(({ name }) =>
      values?.some((value) => value.toLowerCase().includes(name.toLowerCase())),
    )
  }

  return (
    matches(template.equipments, filters.equipmentFilters) &&
    matches(template.bodyParts, filters.bodyPartFilters) &&
    matches(template.targetMuscles, filters.targetMuscleFilters) &&
    matches(template.secondaryMuscles, filters.secondaryMuscleFilters)
  )
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\b(pull|push|chin|sit)up(s?)\b/g, '$1 up$2')
    .replace(/\b\w+\b/g, (word) => exerciseAliases.get(word) ?? word)
}

export function searchExercises<T>(items: T[], query: string, getName: (item: T) => string): T[] {
  const term = normalize(query)
  if (!term) return items

  const words = term.split(' ')
  const candidates = items.map((item) => ({ exercise: item, name: normalize(getName(item)) }))
  const matches = candidates.filter(({ name }) =>
    words.every((word) => (' ' + name).includes(' ' + word)),
  )

  if (!matches.length) {
    const fuzzyCandidates = candidates.filter(({ name }) => !name.includes(term))
    const fuse = new Fuse(fuzzyCandidates, {
      keys: ['name'],
      threshold: 0.25,
      ignoreLocation: true,
    })
    return fuse.search(term).map((result) => result.item.exercise)
  }

  function rank(name: string): number {
    if (name === term) return 0
    if (name.startsWith(term)) return 1
    if ((' ' + name).includes(' ' + term)) return 2
    return 3
  }

  return matches.sort((a, b) => rank(a.name) - rank(b.name)).map(({ exercise }) => exercise)
}
