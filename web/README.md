# Documentation website

An [Astro](https://astro.build) + [Starlight](https://starlight.astro.build) site
built from the Markdown files at the repository root. The root `*.md` files are
the only source of content; nothing in `web/` copies them. Diagrams are written
in [Mermaid](https://mermaid.js.org/) inside the Markdown (rendered on the site
by [`astro-mermaid`](https://www.npmjs.com/package/astro-mermaid) and on GitHub
natively), with a few hand-authored SVG files under `diagrams/`.

This project uses **[bun](https://bun.sh/)** for package management and scripts.

```bash
cd web
bun install
bun run dev      # http://localhost:4321/XP8/ (edits to ../*.md reload live)
bun run build    # static output in web/dist/
bun run preview  # serve the built site
```

## How it works

- `src/lib/docs.ts` reads `../*.md`. `README.md` becomes the home page, and its
  **Contents** list sets page order, sidebar labels, and page descriptions. Root
  `.md` files not in that list are still published, sorted after the rest.
- `src/content.config.ts` has a custom content loader. It takes each page title
  from the file's `# H1` (so the source files need no frontmatter) and rewrites
  `other-page.md#anchor` links to site URLs.
- `src/pages/[file].ts` serves each source file unmodified, e.g. `/display.md`.
- `src/pages/llms.txt.ts` generates [`/llms.txt`](https://llmstxt.org), which
  indexes those raw Markdown files with a description of each.
- `src/pages/llms-full.txt.ts` generates `/llms-full.txt`, every page in one file.
- `scripts/sync-diagrams.mjs` copies `../diagrams/` into `public/diagrams/`
  before each dev/build so SVG illustrations resolve.

## Diagrams

- **Mermaid**: use a fenced ```` ```mermaid ```` block in any root Markdown
  file. GitHub renders these too, so the source stays readable without the site.
- **SVG**: add files under `diagrams/` at the repository root and reference them
  with a relative path, e.g. `![alt](diagrams/memory-map.svg)`. The loader
  rewrites the path to the site base, and the sync script copies the files.

## Publishing to GitHub Pages

The workflow at [`.github/workflows/pages.yml`](../.github/workflows/pages.yml)
builds this site and publishes it to GitHub Pages on every push to `main` that
changes the root Markdown, `diagrams/`, or `web/`. It can also be run by hand
from the Actions tab (**Run workflow**).

**One-time setup by the repository owner:** open **Settings → Pages → Build and
deployment** and set the **Source** to **GitHub Actions**. The workflow then
publishes to `https://kerryhatcher.github.io/XP8/`.

The workflow pins every action to a commit SHA, runs `bun install
--frozen-lockfile`, passes the Pages `origin` and `base_path` into the build as
`SITE_URL`/`BASE_PATH`, and uploads `web/dist` as the Pages artifact.

### Deploying elsewhere

The defaults target GitHub Pages. Override them at build time for another host:

```bash
SITE_URL=https://docs.example.com BASE_PATH=/ bun run build
```

(`BASE_PATH=/` or an empty value means the site is served from the domain root.)

## Licence

The website code under `web/` is MIT licensed. The Markdown documentation it
renders is CC BY-SA 4.0. See the repository root `LICENSE` and `LICENSE-DOCS`.

## Generated HTML validation

Run the checks with Bun:

```sh
cd web
bun install --frozen-lockfile
bun run check
bunx playwright install chromium
bun run test
```

`validate:html` checks every built HTML page, including the 404 page, without a legacy baseline. The configuration enforces valid HTML IDs (nonempty, no whitespace) while preserving `_top` and existing numbered heading anchors. It disables presentation preferences such as quote style and self-closing void tags rather than treating them as markup defects.

Committed Bun patches adapt Starlight 0.43.2 and Expressive Code 0.44.4 output: action buttons have explicit types, copy controls have accessible labels and valid span children, and code lines use phrasing elements while preserving grid styling. The expandable contents menu has a distinct accessible name from the desktop TOC. The search input receives focus even when its deferred UI finishes loading after the dialog opens. Frozen installs apply the patches automatically; review them when upgrading these packages.

Browser tests check keyboard search at mobile/desktop widths, visible TOC navigation, preserved top anchors, code layout, and exact multiline clipboard output. The PR workflow runs these checks, and the Pages build validates HTML before publishing.

### Nu conformance checks

Install Java 21 or newer to run `bun run validate:nu`. The pinned `vnu-jar`
package is project-local; CI installs Java before checking every generated page.
`bun run test` runs both HTML validators and browser checks. Nu has no baseline or
error exclusions here.

The dependency patches also wrap sidebar scripts in hidden, aria-hidden spans
(to retain Starlight's Safari/VoiceOver workaround with valid HTML), encode copy
payloads as JSON instead of DEL-separated text, and name syntax-color properties
`--ec-0` / `--ec-1` for Nu parser compatibility. Both property declarations and
CSS references change together; browser tests verify light/dark colors and exact
multiline clipboard contents.
