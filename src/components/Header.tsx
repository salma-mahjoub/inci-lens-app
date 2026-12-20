import { text, type Language } from '../i18n/dictionary'
import Logo from './Logo'

interface HeaderProps {
  language: Language
  onLanguage: (language: Language) => void
  onAbout: () => void
}

const LANGUAGES: Language[] = ['fr', 'en']

export default function Header({ language, onLanguage, onAbout }: HeaderProps) {
  const t = text[language]
  return (
    <header className="header">
      <div className="brand">
        <Logo size={30} />
        <span className="brand-name">inci-lens</span>
      </div>
      <div className="header-actions">
        <div className="segmented" role="group" aria-label="Language / Langue">
          {LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-pressed={language === code}
              aria-label={text[code].languageName}
              onClick={() => onLanguage(code)}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <button type="button" className="link-button" onClick={onAbout}>
          {t.about}
        </button>
      </div>
    </header>
  )
}
