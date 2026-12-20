export type ServiceErrorKind = 'busy' | 'offline' | 'other'

export class ServiceError extends Error {
  readonly kind: ServiceErrorKind

  constructor(kind: ServiceErrorKind, message: string = kind) {
    super(message)
    this.name = 'ServiceError'
    this.kind = kind
  }
}
