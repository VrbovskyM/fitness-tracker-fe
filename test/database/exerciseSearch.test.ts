import { describe, expect, it } from 'vitest'
import { exerciseAliases } from '@/config/exerciseAliases'
import catalog from '@/db/data/exercises.json'
import { db } from '@/db/dexie'
import { DexieExerciseRepository } from '@/repositories/dexie/DexieExerciseRepository'
import { DexieExerciseTemplateRepository } from '@/repositories/dexie/DexieExerciseTemplateRepository'
import { searchExercises } from '@/utils/searchExercises'

describe('exercise search', () => {
  const names = ['Barbell Bench Press', 'Bench Incline Press', 'Bench Press Plus', 'Bench Press']
  const search = (query: string): string[] => searchExercises(names, query, (name) => name)

  it('ranks exact names, prefixes, phrases and separated words in order', () => {
    expect(search(' BENCH-press ')).toEqual([names[3], names[2], names[0], names[1]])
    expect(search('press bench')).toHaveLength(4)
    expect(search('bb press')).toEqual([names[0]])
    expect(search('bnch press')).toContain('Bench Press')
    expect(search('  ')).toEqual(names)
  })

  it('matches word starts and common aliases', () => {
    const exercises = ['Throw Down', 'Cable Row', 'Dumbbell Romanian Deadlift']
    const find = (query: string): string[] => searchExercises(exercises, query, (name) => name)
    expect(find('row')).toEqual(['Cable Row'])
    expect(searchExercises(['Throw Down'], 'row', (name) => name)).toEqual([])
    expect(find('db rdl')).toEqual([exercises[2]])
  })

  it('resolves every alias to the same catalog results as its full name', () => {
    const catalogNames = catalog.map(({ name }) => name)
    const find = (query: string): string[] => searchExercises(catalogNames, query, (name) => name)
    for (const [alias, fullName] of exerciseAliases) {
      const results = find(fullName)
      expect(results.length, alias).toBeGreaterThan(0)
      expect(find(alias.toUpperCase()), alias).toEqual(results)
    }
  })

  it('sorts both tabs alphabetically only when browsing', async () => {
    await db.exerciseTemplates.bulkAdd([
      { id: 1, uid: 'uid-1', name: 'Cable Row', isCustom: false },
      { id: 2, uid: 'uid-2', name: 'Band Row', isCustom: false },
    ])
    await db.exercises.bulkAdd(
      [1, 2].map((id) => ({ id, exerciseTemplateUid: `uid-${id}`, order: id })),
    )
    for (const repo of [new DexieExerciseTemplateRepository(), new DexieExerciseRepository()]) {
      const browse = await repo.getPaginated()
      const search = await repo.getPaginated({ searchQuery: 'row' })
      expect(browse.data.map((item) => item.id)).toEqual([2, 1])
      expect(search.data.map((item) => item.id)).toEqual([1, 2])
    }
  })

  it('combines equipment and muscle filters before searching in both tabs', async () => {
    await db.exerciseTemplates.bulkAdd([
      {
        id: 1,
        uid: 'uid-1',
        name: 'Cable Row',
        isCustom: false,
        equipments: ['cable'],
        targetMuscles: ['lats'],
      },
      {
        id: 2,
        uid: 'uid-2',
        name: 'Band Row',
        isCustom: false,
        equipments: ['band'],
        targetMuscles: ['lats'],
      },
      { id: 3, uid: 'uid-3', name: 'Cable Row High', isCustom: false, equipments: ['cable'] },
    ])
    await db.exercises.bulkAdd(
      [1, 2, 3].map((id) => ({ id, exerciseTemplateUid: `uid-${id}`, order: id })),
    )
    for (const repo of [new DexieExerciseTemplateRepository(), new DexieExerciseRepository()]) {
      const results = await repo.getPaginated({
        searchQuery: 'row',
        equipmentFilters: [{ id: 1, uid: 'uid-1', name: 'Cable' }],
        targetMuscleFilters: [{ id: 1, uid: 'uid-1', name: 'lats' }],
      })
      expect(results.data.map((item) => item.id)).toEqual([1])
    }
  })

  it('filters before ranking and paginates both tabs in relevance order', async () => {
    await db.exerciseTemplates.bulkAdd([
      { id: 1, uid: 'uid-1', name: 'Archer Pull Up', isCustom: false },
      { id: 2, uid: 'uid-2', name: 'Pull-Up', isCustom: true },
      { id: 3, uid: 'uid-3', name: 'Jump', instructions: 'Pull up', isCustom: false },
    ])
    await db.exercises.bulkAdd(
      [1, 2, 3].map((id) => ({ id, exerciseTemplateUid: `uid-${id}`, order: id })),
    )
    const templates = new DexieExerciseTemplateRepository()
    const workouts = new DexieExerciseRepository()
    const page = { page: 1, pageSize: 1 }
    for (const repo of [templates, workouts]) {
      const results = await repo.getPaginated({ searchQuery: 'pullup' }, page)
      expect(results.pagination.total).toBe(2)
      expect(results.data.map((item) => item.id)).toEqual([2])
    }
    const system = await templates.getPaginated({ searchQuery: 'pull up', typeFilter: 'system' })
    expect(system.data.map((item) => item.id)).toEqual([1])
    await db.exerciseTemplates.update(2, { name: 'Dip' })
    const updated = await templates.getPaginated({ searchQuery: 'pull up' })
    expect(updated.data.map((item) => item.id)).toEqual([1])
  })
})
