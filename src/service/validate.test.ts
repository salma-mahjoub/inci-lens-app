import { describe, expect, test } from 'vitest'
import { ServiceError } from './errors'
import { sampleAnalysis } from './fixtures'
import { validateAnalysis } from './validate'

const copy = () => structuredClone(sampleAnalysis) as unknown as Record<string, unknown>

function rejects(data: unknown) {
  try {
    validateAnalysis(data)
  } catch (error) {
    expect(error).toBeInstanceOf(ServiceError)
    expect((error as ServiceError).kind).toBe('other')
    return
  }
  throw new Error('expected validateAnalysis to throw')
}

describe('validateAnalysis', () => {
  test('accepts a complete valid analysis', () => {
    expect(validateAnalysis(copy())).toEqual(sampleAnalysis)
  })
  test('accepts a not-found analysis with empty lists and no box', () => {
    const data = { ...copy(), found: false, box: null, ingredients: [], text: '' }
    expect(validateAnalysis(data).found).toBe(false)
  })
  test('rejects a missing ingredients list', () => {
    const data = copy()
    delete data.ingredients
    rejects(data)
  })
  test('rejects another schema version', () => {
    rejects({ ...copy(), schema_version: 2 })
  })
  test('rejects a role without French text', () => {
    rejects({ ...copy(), ingredients: [{ name: 'AQUA', roles: [{ en: 'solvent' }] }] })
  })
  test('rejects a box value above 1', () => {
    rejects({ ...copy(), box: { xmin: 0, ymin: 0, xmax: 1.2, ymax: 1 } })
  })
  test('rejects things that are not objects', () => {
    rejects(null)
    rejects('nope')
    rejects([])
  })
})
