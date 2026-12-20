import type { Analysis } from './types'

/** A realistic analysis, used by the mock service and by tests. */
export const sampleAnalysis: Analysis = {
  schema_version: 1,
  found: true,
  score: 0.97,
  box: { xmin: 0.1, ymin: 0.4, xmax: 0.9, ymax: 0.8 },
  ingredients: [
    {
      name: 'AQUA',
      roles: [{ en: 'dissolves other ingredients', fr: 'dissout les autres ingrédients' }],
    },
    {
      name: 'SODIUM LAURETH SULFATE',
      roles: [
        { en: 'cleanses (lifts dirt and oil away)', fr: 'nettoie (décolle la saleté et le gras)' },
        { en: 'makes the product foam', fr: 'fait mousser le produit' },
      ],
    },
    {
      name: 'GLYCERIN',
      roles: [
        {
          en: 'attracts and holds water (moisturising)',
          fr: "attire et retient l'eau (hydratant)",
        },
      ],
    },
  ],
  no_function: ['CAPRYLOYL GLYCERIN'],
  unrecognised: 1,
  text: 'AQUA, SODIUM LAURETH SULFATE, GLYCERIN, CAPRYLOYL GLYCERIN',
}
