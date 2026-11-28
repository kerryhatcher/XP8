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

## Deployment

The defaults target GitHub Pages at `https://kerryhatcher.github.io/XP8/`.
`.github/workflows/pages.yml` builds and deploys on push. To deploy elsewhere,
override the defaults at build time:

```bash
SITE_URL=https://docs.example.com BASE_PATH=/ bun run build
```

## Licence

The website code under `web/` is MIT licensed. The Markdown documentation it
renders is CC BY-SA 4.0. See the repository root `LICENSE` and `LICENSE-DOCS`.
