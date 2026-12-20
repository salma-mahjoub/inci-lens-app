import { text, type Language, type TextKey } from '../i18n/dictionary'
import type { ErrorKind } from '../state'

interface ErrorViewProps {
  language: Language
  kind: ErrorKind
  onRetry: () => void
}

const KEYS: Record<ErrorKind, [TextKey, TextKey]> = {
  noList: ['errNoListTitle', 'errNoListBody'],
  busy: ['errBusyTitle', 'errBusyBody'],
  limit: ['errLimitTitle', 'errLimitBody'],
  offline: ['errOfflineTitle', 'errOfflineBody'],
  other: ['errOtherTitle', 'errOtherBody'],
}

export default function ErrorView({ language, kind, onRetry }: ErrorViewProps) {
  const t = text[language]
  const [title, body] = KEYS[kind]
  return (
    <section className="screen error" role="alert">
      <h1>{t[title]}</h1>
      <p className="lead">{t[body]}</p>
      <div className="actions">
        <button type="button" className="primary" onClick={onRetry}>
          {t.tryAgain}
        </button>
      </div>
    </section>
  )
}
