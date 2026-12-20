import { ServiceError } from './errors'
import type { Analysis, Box, Ingredient, Role } from './types'

const bad = (what: string): never => {
  throw new ServiceError('other', `Unexpected answer from the service: ${what}`)
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isFraction = (value: unknown): value is number =>
  typeof value === 'number' && value >= 0 && value <= 1

function checkBox(value: unknown): Box | null {
  if (value === null) return null
  if (!isObject(value)) return bad('box')
  const { xmin, ymin, xmax, ymax } = value
  if (![xmin, ymin, xmax, ymax].every(isFraction)) return bad('box values')
  return { xmin, ymin, xmax, ymax } as Box
}

function checkRole(value: unknown): Role {
  if (!isObject(value) || typeof value.en !== 'string' || typeof value.fr !== 'string') {
    return bad('role')
  }
  return { en: value.en, fr: value.fr }
}

function checkIngredient(value: unknown): Ingredient {
  if (!isObject(value) || typeof value.name !== 'string' || !Array.isArray(value.roles)) {
    return bad('ingredient')
  }
  return { name: value.name, roles: value.roles.map(checkRole) }
}

/** The answer of the Space as an `Analysis`; throws `ServiceError('other')` on any deviation. */
export function validateAnalysis(data: unknown): Analysis {
  if (!isObject(data)) return bad('not an object')
  if (data.schema_version !== 1) return bad('schema_version')
  if (typeof data.found !== 'boolean') return bad('found')
  if (typeof data.score !== 'number') return bad('score')
  if (!Array.isArray(data.ingredients)) return bad('ingredients')
  if (!Array.isArray(data.no_function) || !data.no_function.every((n) => typeof n === 'string')) {
    return bad('no_function')
  }
  if (typeof data.unrecognised !== 'number') return bad('unrecognised')
  if (typeof data.text !== 'string') return bad('text')
  return {
    schema_version: 1,
    found: data.found,
    score: data.score,
    box: checkBox(data.box),
    ingredients: data.ingredients.map(checkIngredient),
    no_function: data.no_function as string[],
    unrecognised: data.unrecognised,
    text: data.text,
  }
}
