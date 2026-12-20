export type ServiceErrorKind = 'busy' | 'limit' | 'offline' | 'other'

export class ServiceError extends Error {
  readonly kind: ServiceErrorKind
  /** True when waiting a few seconds can fix it (a full queue), false for a daily quota. */
  readonly retryable: boolean

  constructor(kind: ServiceErrorKind, message: string = kind, retryable = false) {
    super(message)
    this.name = 'ServiceError'
    this.kind = kind
    this.retryable = retryable
  }
}
