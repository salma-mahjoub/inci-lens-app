import { createMockService } from './mockService'
import { withPatience } from './patient'
import { createSpaceService } from './spaceService'
import type { AnalysisService } from './types'

export const DEFAULT_SPACE_ID = 'salma-mahjoub/inci-lens-demo'

/** The mock when `VITE_USE_MOCK=true`, else the Space named by `VITE_SPACE_ID`. */
export function getService(): AnalysisService {
  if (import.meta.env.VITE_USE_MOCK === 'true') return createMockService()
  return withPatience(createSpaceService(import.meta.env.VITE_SPACE_ID || DEFAULT_SPACE_ID))
}

export { ServiceError } from './errors'
export type { ServiceErrorKind } from './errors'
export type { Analysis, AnalysisService, Box, Ingredient, Role } from './types'
