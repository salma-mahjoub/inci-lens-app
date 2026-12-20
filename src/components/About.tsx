import { useEffect, useRef } from 'react'
import { text, type Language } from '../i18n/dictionary'

interface AboutProps {
  language: Language
  onClose: () => void
}

/** A modal dialog: focus moves in, Escape closes, focus returns to the button that opened it. */
export default function About({ language, onClose }: AboutProps) {
  const t = text[language]
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    closeButton.current?.focus()
    return () => opener?.focus()
  }, [])

  return (
    <div
      className="backdrop"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="about-title" className="dialog">
        <h2 id="about-title">{t.about}</h2>
        <p>{t.aboutBody}</p>
        <p className="note">{t.limits}</p>
        <button ref={closeButton} type="button" className="primary" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </div>
  )
}
