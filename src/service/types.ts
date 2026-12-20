export interface Box {
  xmin: number
  ymin: number
  xmax: number
  ymax: number
}

export interface Role {
  en: string
  fr: string
}

export interface Ingredient {
  name: string
  roles: Role[]
}

/** The answer of the Space (`schema_version` 1). */
export interface Analysis {
  schema_version: 1
  found: boolean
  score: number
  box: Box | null
  ingredients: Ingredient[]
  no_function: string[]
  unrecognised: number
  text: string
}

export interface AnalysisService {
  /** `onWaking` is called when the service is asleep or starting and the call has to wait. */
  analyze(photo: Blob, signal?: AbortSignal, onWaking?: () => void): Promise<Analysis>
}
