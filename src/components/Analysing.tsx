import { useEffect, useState } from 'react'
import { text, type Language } from '../i18n/dictionary'

interface AnalysingProps {
  language: Language
  photoUrl: string
  slow: boolean
}

const STEP_MS = 4000

/**
 * The service gives no progress, so the bar is only a presentation of the wait: it fills quickly
 * at first, then ever more slowly, and never reaches the end before the answer comes (the screen
 * is replaced then). The three step names follow the real order of the chain.
 */
export default function Analysing({ language, photoUrl, slow }: AnalysingProps) {
  const t = text[language]
  const steps = [t.stepFind, t.stepRead, t.stepMatch]
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setCurrent((n) => Math.min(n + 1, steps.length - 1)), STEP_MS)
    return () => clearInterval(timer)
  }, [steps.length])

  return (
    <section className="screen analysing">
      <div className="photo-frame">
        <img className="photo" src={photoUrl} alt="" />
        <div className="scan" aria-hidden="true" />
      </div>
      <div role="status" aria-live="polite" className="status">
        <h1>{t.analysingTitle}</h1>
        {slow && <p className="waking">{t.waking}</p>}
      </div>
      <p className="step" key={current}>
        {steps[current]}…
      </p>
      <div className="progress" aria-hidden="true">
        <div className="progress-fill" />
      </div>
    </section>
  )
}
