import { useCallback, useEffect, useState } from 'react'
import type { Language } from './dictionary'

export type { Language } from './dictionary'

export const STORAGE_KEY = 'inci-lens.language'

const isLanguage = (value: string | null): value is Language => value === 'fr' || value === 'en'

/** The saved choice if valid, else French for French browsers, else English. */
export function detectLanguage(navigatorLanguage: string, saved: string | null): Language {
  if (isLanguage(saved)) return saved
  return navigatorLanguage.toLowerCase().startsWith('fr') ? 'fr' : 'en'
}

function initialLanguage(): Language {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(STORAGE_KEY)
  } catch {
    // storage blocked (private mode): start from the browser language
  }
  return detectLanguage(navigator.language ?? 'en', saved)
}

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(initialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // storage blocked: the choice only lasts for this visit
    }
  }, [])

  return { language, setLanguage }
}
