# hg-design

Design process, review and persona agents for web pages, app screens and graphic pieces. Brand facts (fonts, palette, logos, clients) never live here: each project keeps them in `docs/knowledge/` or `_bmad/custom/<skill>.toml`.

## Skills

- `design-craft` — studio-level process (subject → references → token plan → build → screenshots → fix P0–P3), the "AI defaults" list, craft numbers, Tailwind notes and `scripts/snap.mjs` (screenshot tool with size presets, `--full` in chunks, `--selector`, `--dark`, `--reduced-motion`).
- `design-review-and-log` — improve on top instead of redesigning, mock one section first, role-based review folders (`review-YYYY-MM-DD/{direction,ux,graphic,seo}.md` + before/after screenshots) and the design log format.
- `brand-criteria` — the "brand rule vs the AI default it resembles" table with doses, sources of distinctiveness, each client with its own visual system, and vectorizing a raster logo (potrace ×4, smoothing, evenodd); template in `references/`.
- `agent-graphic-designer` — Julieta, graphic designer persona (BMAD format, works without BMAD): Instagram templates, sales kit, proposals, menus, identities, brand criteria, RV visual review and DX three directions.
- `agent-illustrator` — Malena, illustrator persona (BMAD format, works without BMAD): light SVG scenes with a watercolor look, separators, icons, illustrated maps, motion storyboards and rendered review.

## Overrides per project

- `_bmad/custom/agent-graphic-designer.toml`, `_bmad/custom/agent-illustrator.toml`: `persistent_facts` with brand, paths and clients.
- Without BMAD: `docs/knowledge/brand.md`, `brand-criteria.md`, `design-paths.md`, `design-log.md`.

## Install

```
/plugin install hg-design@hello-galaxy-kit
```

One step, once the repo is on GitHub: `/plugin install hg-design --marketplace <owner>/hello-galaxy-kit`.
