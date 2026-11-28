# Contributing

## Conventions

- **GitHub Actions: pin every `uses:` to a full commit SHA — never a tag or
  branch.** Keep the human-readable tag in a trailing comment. Renovate/Dependabot
  may update the SHA, but the pinned SHA is the source of truth.

  ```yaml
  - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
  ```

- **JavaScript/TypeScript: use [bun](https://bun.sh/), not npm or node.**
  Commit `bun.lock`; CI installs with `bun install --frozen-lockfile`.

- **Documentation is the source of truth.** The root `*.md` files are both the
  wiki and the only content source for the site under `web/`. `README.md` is the
  site home page, and its **Contents** list sets page order and sidebar labels.

- **Diagrams.** Prefer Mermaid fenced blocks (they render on GitHub and on the
  site). For anything Mermaid cannot express well (to-scale maps, pinouts),
  add an SVG under `diagrams/` and reference it with a relative path.

- **Never commit per-unit data** — IMEI, radio calibration (`modemst*`, `fsg`,
  `fsc`, `persist`), or device keys. Document, never publish.

## Licensing

This repository is dual-licensed:

- **Code and utilities** (scripts, tools, and the site under `web/`) — MIT.
  See [`LICENSE`](LICENSE).
- **Documentation** (the Markdown pages) — CC BY-SA 4.0. See
  [`LICENSE-DOCS`](LICENSE-DOCS).

By contributing, you agree your code is MIT-licensed and your documentation is
CC BY-SA 4.0 licensed.

## Local checks

```bash
cd web
bun install
bun run check   # astro check
bun run build   # static site in web/dist/
```
