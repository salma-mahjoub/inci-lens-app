export type Language = 'fr' | 'en'

const en = {
  homeTitle: 'Understand what is in your hair product',
  homeLead:
    'Photograph the ingredient list (INCI) on the back of your shampoo, conditioner, mask or treatment.',
  takePhoto: 'Take a photo',
  choosePhoto: 'Choose an image',
  homeNote: 'Indicative analysis: always check the label.',
  analysingTitle: 'Analysing your photo',
  stepFind: 'Finding the list',
  stepRead: 'Reading the text',
  stepMatch: 'Matching the names',
  waking: 'Waking up the service, this can take a minute.',
  countOne: '1 ingredient recognised',
  countOther: '{n} ingredients recognised',
  noneRecognised: 'No ingredient could be recognised on this photo.',
  unrecognisedNote: 'Some items of the text could not be recognised.',
  noFunction: 'No known function listed for: {names}.',
  showRead: 'Show what was read',
  source: 'Source: EU CosIng database (European Commission).',
  limits:
    'Reading can be wrong, especially on blurry or curved labels. Check the label. This is not medical or allergy advice.',
  newPhoto: 'New photo',
  tryAgain: 'Try again',
  errNoListTitle: 'No ingredient list found',
  errNoListBody: 'Take the photo of the back of the product, closer to the list, with good light.',
  errBusyTitle: 'The service is busy',
  errBusyBody: 'The free service is shared. Try again in a few minutes.',
  errLimitTitle: 'Daily limit reached',
  errLimitBody: 'The free service allows a few analyses per day. Come back tomorrow.',
  errOfflineTitle: 'You are offline',
  errOfflineBody: 'Connect to the internet and try again.',
  errOtherTitle: 'Something went wrong',
  errOtherBody: 'Please try again.',
  about: 'About',
  aboutBody:
    "Your photo is sent to a Hugging Face Space to be analysed, processed in memory and not kept. Ingredient functions come from the European Commission's CosIng database.",
  close: 'Close',
  languageName: 'English',
  listFound: 'Ingredient list found on your photo',
}

const fr: typeof en = {
  homeTitle: 'Comprends ce que contient ton produit capillaire',
  homeLead:
    'Photographie la liste des ingrédients (INCI) au dos de ton shampooing, après-shampooing, masque ou soin.',
  takePhoto: 'Prendre une photo',
  choosePhoto: 'Choisir une image',
  homeNote: "Analyse indicative : vérifie toujours l'étiquette.",
  analysingTitle: 'Analyse de ta photo',
  stepFind: 'Recherche de la liste',
  stepRead: 'Lecture du texte',
  stepMatch: 'Association des noms',
  waking: 'Réveil du service, cela peut prendre une minute.',
  countOne: '1 ingrédient reconnu',
  countOther: '{n} ingrédients reconnus',
  noneRecognised: "Aucun ingrédient n'a pu être reconnu sur cette photo.",
  unrecognisedNote: "Certains éléments du texte n'ont pas pu être reconnus.",
  noFunction: 'Aucune fonction connue pour : {names}.',
  showRead: 'Voir le texte lu',
  source: 'Source : base européenne CosIng (Commission européenne).',
  limits:
    "La lecture peut être fausse, surtout sur des étiquettes floues ou courbes. Vérifie l'étiquette. Ce n'est pas un avis médical ni sur les allergies.",
  newPhoto: 'Nouvelle photo',
  tryAgain: 'Réessayer',
  errNoListTitle: "Aucune liste d'ingrédients trouvée",
  errNoListBody: 'Photographie le dos du produit, plus près de la liste et avec une bonne lumière.',
  errBusyTitle: 'Le service est occupé',
  errBusyBody: 'Le service gratuit est partagé. Réessaie dans quelques minutes.',
  errLimitTitle: 'Limite du jour atteinte',
  errLimitBody: 'Le service gratuit permet quelques analyses par jour. Reviens demain.',
  errOfflineTitle: 'Tu es hors connexion',
  errOfflineBody: 'Connecte-toi à internet et réessaie.',
  errOtherTitle: 'Un problème est survenu',
  errOtherBody: "Réessaie, s'il te plaît.",
  about: 'À propos',
  aboutBody:
    'Ta photo est envoyée à un Space Hugging Face pour être analysée, traitée en mémoire et non conservée. Les fonctions des ingrédients viennent de la base CosIng de la Commission européenne.',
  close: 'Fermer',
  languageName: 'Français',
  listFound: 'Liste des ingrédients trouvée sur ta photo',
}

export type Dictionary = typeof en
export type TextKey = keyof Dictionary

export const text: Record<Language, Dictionary> = { en, fr }

/** Replace `{name}` markers in a text. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (marker, name: string) =>
    name in values ? String(values[name]) : marker,
  )
}

/** The singular text for one, the plural text otherwise; `{n}` is the count. */
export function plural(
  language: Language,
  n: number,
  one: TextKey,
  other: TextKey,
  values: Record<string, string | number> = {},
): string {
  return fill(text[language][n === 1 ? one : other], { n, ...values })
}
