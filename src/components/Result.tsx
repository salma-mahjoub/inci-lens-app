import { fill, plural, text, type Language } from '../i18n/dictionary'
import type { Analysis } from '../service'
import IngredientCard from './IngredientCard'
import ListOverlay from './ListOverlay'

interface ResultProps {
  analysis: Analysis
  photoUrl: string
  language: Language
  onNewPhoto: () => void
}

export default function Result({ analysis, photoUrl, language, onNewPhoto }: ResultProps) {
  const t = text[language]
  const { ingredients, no_function: noFunction, unrecognised, box } = analysis
  const recognised = ingredients.length + noFunction.length

  return (
    <section className="screen result">
      <div className="photo-frame">
        <img className="photo" src={photoUrl} alt={t.listFound} />
        {box && <ListOverlay box={box} />}
      </div>

      <h1>
        {recognised === 0
          ? t.noneRecognised
          : plural(language, recognised, 'countOne', 'countOther')}
      </h1>

      {ingredients.length > 0 && (
        <ul className="cards">
          {ingredients.map((ingredient) => (
            <IngredientCard key={ingredient.name} ingredient={ingredient} language={language} />
          ))}
        </ul>
      )}

      {noFunction.length > 0 && (
        <p className="note">{fill(t.noFunction, { names: noFunction.join(', ') })}</p>
      )}
      {unrecognised > 0 && <p className="note">{t.unrecognisedNote}</p>}

      <details>
        <summary>{t.showRead}</summary>
        <pre className="read">{analysis.text}</pre>
      </details>

      <div className="fine">
        <p>{t.source}</p>
        <p>{t.limits}</p>
      </div>

      <div className="actions">
        <button type="button" className="primary" onClick={onNewPhoto}>
          {t.newPhoto}
        </button>
      </div>
    </section>
  )
}
