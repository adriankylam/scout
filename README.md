# Scout

A library of good public-domain handbooks, easy to read and search. Live at **[scout.adrianlam.com](https://scout.adrianlam.com)**.

It starts with the [18F Guides](https://github.com/18F/guides): accessibility, content, UX, 50 design methods, product, engineering, agile, de-risking and engineering hiring, 245 pages in all. (18F's visual identity guide is left out: it is their own logo and brand kit.) Scout is an independent copy, not affiliated with or endorsed by the authors of any guide.

Every page is a plain HTML file, so it works without JavaScript and loads fast. The script adds search across every guide (<kbd>/</kbd>), the phone menu, "on this page" highlighting, and <kbd>[</kbd> / <kbd>]</kbd> for the previous and next page.

## Run it locally

The site in `public/` is built and committed, so it can be served as it is:

```sh
python3 -m http.server -d public   # then open http://localhost:8000
node tools/build.js                # rebuild public/ after changing content/ or src/
```

| Path | What it is |
| --- | --- |
| `sources/<id>/import.js` | One importer per source of guides; it turns the source into `content/<id>/` |
| `content/<id>/source.json` | The source: name, publisher, licence, and each guide with its navigation |
| `content/<id>/pages/*.json` | One file per page: title, headings, plain text for search, and clean HTML |
| `src/site.css`, `src/site.js` | The look and the small script |
| `tools/build.js` | Builds `public/`: every page, the home page, a page per source, search data and sitemap, with hashed asset names |
| `tools/check.js` | Checks every link, image and #anchor in `public/` |
| `public/shared/` | The shared mini-apps template (see below). Don't edit here |

**Updating the 18F guides.** The importer reads the HTML that 18F's Eleventy site builds, so their includes and shortcodes come out right, and keeps only plain, safe HTML:

```sh
git clone https://github.com/18F/guides /tmp/18f-guides
(cd /tmp/18f-guides && npm ci && npx @11ty/eleventy)
node sources/18f/import.js /tmp/18f-guides
node tools/build.js && node tools/check.js
```

**Adding another source.** Write `sources/<id>/import.js` that produces `content/<id>/` in the same shape (each page's `url` starts with `/<id>/`), put images under `public/files/<id>/`, and run `node tools/build.js`; the home page, navigation, search and sitemap pick it up. Only add guides whose licence allows it (public domain, CC0, CC BY and similar) and credit them in `source.json`, which shows the credit on every page.

## Tests

```sh
node tools/build.js --check   # public/ matches content/ and src/
node tools/check.js           # no broken links
npm install --no-save playwright-core
node .github/smoke.mjs public .github/smoke-extra.mjs
```

The smoke test opens the site in headless Chrome and fails on any console error. GitHub Actions runs all three on every push.

## Deploy

The Cloudflare Worker `scout` (static assets only, `wrangler.jsonc`), deployed by Workers Builds on every push to `main` with no build command, since `public/` is committed. There is no workers.dev address and no preview URLs. Workers Builds doesn't build other branches, so check a branch with `npx wrangler deploy --dry-run`.

## Shared look

The site bar, `?` shortcuts dialog, theme toggle and colours come from Adrian's shared mini-apps template ([mini-apps-shared](https://github.com/adriankylam/mini-apps-shared), private). `public/shared/` is a copy made by its `sync.sh`, with the template version in the file names. From template 1.2.0 the stylesheet and the app switcher load live from [adrianlam.com](https://github.com/adriankylam/adrianlam.com) and only the script is copied. The app icons are in `public/icons/`. Apps carry no GitHub links; credits go in the `?` dialog and the page footer.

## Credits and licence

Code (`tools/`, `src/`, `sources/` and the page templates) is MIT. Guide text keeps its source's licence: the 18F Guides are public domain in the US and dedicated to the public domain worldwide under CC0. See `LICENSE`.
