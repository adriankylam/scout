# Scout

A library of good public-domain handbooks, easy to read and search, in the same
style as [Tricks](https://tricks.adrianlam.com). Live at
[scout.adrianlam.com](https://scout.adrianlam.com).

It starts with the [18F Guides](https://github.com/18F/guides): accessibility,
the content guide, the UX guide, 50 design methods, product, engineering, agile,
de-risking and engineering hiring. 245 pages in all. (18F's visual identity guide
is left out: it is their own logo and brand kit.)

Every page is a plain HTML file, so it works without JavaScript and loads fast.
The script adds search across every guide (`/`), the phone menu, "on this page"
highlighting, and `[` / `]` for the previous and next page.

## How it fits together

| Path | What it is |
| --- | --- |
| `sources/<id>/import.js` | One importer per source of guides. It turns the source into `content/<id>/` |
| `content/<id>/source.json` | The source: name, publisher, licence, and each guide with its navigation |
| `content/<id>/pages/*.json` | One file per page: title, headings, plain text (for search) and clean HTML |
| `src/site.css`, `src/site.js` | The look (Tricks' palette and header) and the small script |
| `tools/build.js` | Builds `public/` from `content/` and `src/`: every page, the home page, a page per source, search data, sitemap |
| `tools/check.js` | Checks every link, image and #anchor in `public/` |
| `public/` | The site, committed, served by Workers static assets (`wrangler.jsonc`) |
| `public/shared/` | The shared mini-apps script (site bar, theme, `?` dialog, app switcher), copied from the shared template; don't edit here. The shared stylesheet is the live one at `https://adrianlam.com/shared/1/mini.css` |

## Updating the 18F guides

```sh
git clone https://github.com/18F/guides /tmp/18f-guides
cd /tmp/18f-guides && npm ci && npx @11ty/eleventy   # builds their _site/
cd -
node sources/18f/import.js /tmp/18f-guides
node tools/build.js && node tools/check.js
```

The importer reads the HTML Eleventy builds rather than the Markdown, so all of
18F's includes and shortcodes come out right. It keeps only plain, safe HTML,
points internal links at this site, and copies the images and small downloads.

## Adding another source

Write `sources/<id>/import.js` that produces `content/<id>/source.json` and
`content/<id>/pages/*.json` in the same shape as the 18F ones (each page's `url`
starts with `/<id>/`), put any images under `public/files/<id>/`, and run
`node tools/build.js`. The home page, navigation, search and sitemap pick it up.
Only add guides whose licence allows it (public domain, CC0, CC BY and similar),
and credit them in `source.json`; the credit shows on every page.

## Checks

```sh
node tools/build.js --check   # public/ matches content/ and src/
node tools/check.js           # no broken links
```

CI runs both, then a headless Chrome smoke test (`.github/smoke.mjs`).

## Licence

Code is MIT. Guide text keeps its source's licence: the 18F Guides are public
domain in the US and CC0 worldwide. See `LICENSE`.
