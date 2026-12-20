# inci-lens app

Installable web app that explains what is in your hair product from a photo of its label.

Take a photo of the ingredient list (INCI) on the back of a shampoo, conditioner, mask or
treatment. The app finds the list, reads it, matches the official INCI names and tells you, in
plain words, what each ingredient is for. French and English, light and dark (it follows your
phone), works in the browser and installs to the home screen.

It says what an ingredient does in a product. It never says whether a product is good or bad for
you, and it is not medical or allergy advice.

<table>
  <tr>
    <td valign="top"><img src="docs/images/phone-home-light.jpg" width="190" alt="Home screen, light theme"></td>
    <td valign="top"><img src="docs/images/phone-home-dark.jpg" width="190" alt="Home screen, dark theme"></td>
    <td valign="top"><img src="docs/images/phone-analysing.jpg" width="190" alt="Analysis in progress on a photo of a shampoo label"></td>
    <td valign="top"><img src="docs/images/phone-result.jpg" width="190" alt="Result: the ingredient list found on the photo and each ingredient with what it does"></td>
  </tr>
</table>

Screenshots taken on a phone, with the public analysis service.

## How it works

```
phone or browser  ->  this app (static, on Vercel)  ->  inci-lens Space (Hugging Face, ZeroGPU)
   photo, resized          calls /analyze                 list detector -> reader -> INCI match
   and straightened                                       -> functions from CosIng
```

The app has no server of its own. It resizes the photo (1600 px on the long side, orientation
fixed), sends it to the public analysis service and shows the answer. The models, the training
work and the service live in [inci-lens](https://github.com/salma-mahjoub/inci-lens); the
answer format is a small versioned JSON (`schema_version: 1`) described in
[docs/web-app-design.md](https://github.com/salma-mahjoub/inci-lens/blob/main/docs/web-app-design.md).

## Run it

Node 22 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

By default the app calls the public Space `salma-mahjoub/inci-lens-demo`. To work without any
network, use the built-in fake service:

```bash
VITE_USE_MOCK=true npm run dev
```

`?mock=empty`, `?mock=busy`, `?mock=offline` or `?mock=error` in the address shows the matching
screen. See [.env.example](.env.example) for the two settings.

## Checks

```bash
npm run lint         # oxlint + prettier
npm run typecheck
npm test             # unit and component tests, including accessibility (axe)
npm run e2e          # end-to-end test in Chrome, on a build with the fake service
npm run lighthouse   # performance, accessibility and best practices on the built app
```

The same checks run on every pull request.

## Privacy

Photos are sent to a Hugging Face Space, processed in memory and not kept. The app stores only
your language choice, in your browser. Nothing is tracked.

## Limits

The reading is wrong on blurry, small or curved labels, so the app always shows the text it read
and reminds you to check the label. The free analysis service is shared: it can be asleep (the
first photo may take a minute) and each visitor without a Hugging Face account has a small daily
number of analyses, after which the app says the service is busy.

## Licence and credits

MIT, see [LICENSE](LICENSE). Ingredient functions come from the European Commission's CosIng
database. The models were trained on photos from Open Beauty Facts (CC BY-SA).
