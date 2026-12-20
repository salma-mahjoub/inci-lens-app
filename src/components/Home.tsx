import { useRef, type ChangeEvent } from 'react'
import { text, type Language } from '../i18n/dictionary'

interface HomeProps {
  language: Language
  onFile: (file: File) => void
}

export default function Home({ language, onFile }: HomeProps) {
  const t = text[language]
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)

  const chosen = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // the same photo can be chosen again
    if (file) onFile(file)
  }

  return (
    <section className="screen home">
      <h1>{t.homeTitle}</h1>
      <p className="lead">{t.homeLead}</p>
      <div className="actions">
        <button type="button" className="primary" onClick={() => camera.current?.click()}>
          {t.takePhoto}
        </button>
        <button type="button" className="secondary" onClick={() => gallery.current?.click()}>
          {t.choosePhoto}
        </button>
      </div>
      <input
        ref={camera}
        data-testid="file-camera"
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={chosen}
      />
      <input
        ref={gallery}
        data-testid="file-gallery"
        type="file"
        accept="image/*"
        hidden
        onChange={chosen}
      />
      <p className="note">{t.homeNote}</p>
    </section>
  )
}
