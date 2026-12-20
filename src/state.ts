import type { Analysis, ServiceErrorKind } from './service'

export type ErrorKind = 'noList' | ServiceErrorKind

export type View =
  | { name: 'home' }
  | { name: 'analysing'; photoUrl: string; slow: boolean }
  | { name: 'result'; photoUrl: string; analysis: Analysis }
  | { name: 'error'; kind: ErrorKind }

export type Action =
  | { type: 'start'; photoUrl: string }
  | { type: 'slow' }
  | { type: 'done'; analysis: Analysis }
  | { type: 'fail'; kind: ServiceErrorKind }
  | { type: 'reset' }

export function reduce(view: View, action: Action): View {
  switch (action.type) {
    case 'start':
      return { name: 'analysing', photoUrl: action.photoUrl, slow: false }
    case 'slow':
      return view.name === 'analysing' ? { ...view, slow: true } : view
    case 'done':
      if (view.name !== 'analysing') return view
      return action.analysis.found
        ? { name: 'result', photoUrl: view.photoUrl, analysis: action.analysis }
        : { name: 'error', kind: 'noList' }
    case 'fail':
      return view.name === 'analysing' ? { name: 'error', kind: action.kind } : view
    case 'reset':
      return { name: 'home' }
  }
}
