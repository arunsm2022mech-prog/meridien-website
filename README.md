# Méridien Brand Society website

Live at https://www.meridienbrandsociety.com (French) and https://www.meridienbrandsociety.com/en/ (English).
Pages: Home, Projects, Team, Sessions & Events, Membership, Work with us, Legal.
Every push to `main` is built and published by Netlify automatically.

## Where things live

| What | File |
| --- | --- |
| Page addresses (French and English) | `src/site/routes.js` |
| Names, colours, logos, social links, Calendly link | `src/site/data.js` |
| Page structure (shared by both languages) | `src/site/render.js` |
| French text | `src/i18n/fr.js` |
| English text | `src/i18n/en.js` |
| Styles (light, dark, print) | `src/style.css` |
| Animations, page transitions, menu, forms | `src/main.js` |
| Home hero (photo, horizon light, streaks) | `src/site/render.js` (`home`), `src/style.css` (Home hero), `public/hero/` |
| Images and logos | `public/` |
| Card photos (home and team page) | `src/site/photos.js` (downloaded at build time) |

`scripts/pages.mjs` builds every page in both languages and writes the language redirects (`public/_redirects`) before each build. It stops the build if a text exists in one language but not the other.

## Common changes

- **Text:** edit the same key in `src/i18n/fr.js` and `src/i18n/en.js`.
- **A project or team member:** edit `projects` in `src/site/data.js` (first names only).
- **Department members:** add first names to `departments` in `src/site/data.js`.
- **Online booking:** paste the Calendly link into `contact.calendly` in `src/site/data.js`.
- **A card photo:** change its `id` in `src/site/photos.js` (any free Unsplash photo); the build downloads and resizes it.

Commit and push to `main`: Netlify publishes within about a minute.

## Run it locally

```
npm install
npm run dev      # http://localhost:5173 (French) and /en/ (English)
npm run build    # production build in dist/
```

## Language routing

`public/_redirects` (generated) sends visitors whose browser is not in French to the English version of each page.
The FR/EN switch stores the visitor's choice in the `nf_lang` cookie, which Netlify uses instead of the browser language.

## Forms

The membership and partner forms are Netlify Forms. Submissions appear in Netlify under Forms, with a `language` field (fr or en).
