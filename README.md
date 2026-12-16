# fita-docs

[![CI](https://github.com/Fita-data/fita-docs/actions/workflows/ci.yml/badge.svg)](https://github.com/Fita-data/fita-docs/actions) [![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

Source of the [fita](https://github.com/Fita-data/fita) documentation site, in English and Spanish, published at https://fita-data.github.io/fita-docs/.

Built with Astro Starlight from Markdown. The reference pages are generated from the fita repository and a fita binary, never written by hand.

## Layout

```
src/content/docs/
  en/
    getting-started/   install, the demo in five minutes, your own data
    concepts/          golden records, matching, stable ids, explanations, packs
    guides/            one task per page: CSV and Excel, PostgreSQL, rules, review, dbt, MCP, CI
    reference/         commands, configuration, rule functions, warnings, errors, JSON (generated)
    benchmarks.md, comparison.md, roadmap.md, privacy.md
  es/                  the pages translated so far, with the same paths
public/examples/       the files the guides use, which readers can download
src/styles/fita.css    the fita brand on Starlight
src/fonts/             Sora, under the SIL Open Font License
scripts/
  gen-reference.mjs    writes reference/ from a fita build and the fita repository
  schema-to-md.mjs     turns a JSON Schema of a project file into a page
  run-snippets.mjs     runs the ```sh run blocks of every page with fita
  check-a11y.mjs       checks every built page with axe, light and dark
docs/
  STYLE.md             writing rules for this site
  ROADMAP.md           planned pages
```

A Spanish page that does not exist yet shows the English one, with a notice.

## Local preview

```sh
npm ci
npm run dev
```

## Checks

```sh
npm run build                                    # also checks every internal link
FITA=path/to/fita npm run check-snippets         # runs the ```sh run blocks
npx playwright install chromium && npm run check-a11y
```

After a fita release, regenerate the reference with the new binary and commit it:

```sh
npm run gen-reference -- --repo ../fita --fita ../fita/target/release/fita
```

## License

Apache License 2.0. Sora is under the SIL Open Font License 1.1 (`src/fonts/OFL.txt`).
