import type { Language } from '../i18n/dictionary'
import type { Ingredient } from '../service'

interface IngredientCardProps {
  ingredient: Ingredient
  language: Language
}

export default function IngredientCard({ ingredient, language }: IngredientCardProps) {
  return (
    <li className="card">
      <h2 className="card-name">{ingredient.name}</h2>
      <ul className="roles">
        {ingredient.roles.map((role) => (
          <li key={role.en}>{role[language]}</li>
        ))}
      </ul>
    </li>
  )
}
