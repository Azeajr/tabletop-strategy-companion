# Tabletop Strategy Companion

Local-first, mobile-first PWA for glanceable board game strategy at the physical table. Reactive state machine: Phase → Category → Condition → Strategy.

**Live**: https://tabletop-companion.pages.dev

---

## Features

- **Study Mode** — full strategy text, with light and dark colors that follow your device
- **Stealth Mode** — amber on black, key strategies first, expandable short tips
- **Search** — filter games by name or description and live advice by condition
- **Phase stepper** — tap to filter strategies by game phase
- **Context filters** — binary Yes/No toggles that show phase-relevant strategies only
- **Exclusive accordion** — one condition open at a time, with arrow keys to move between conditions
- **Offline-first** — SQLite Wasm + OPFS, service worker precache, no network needed at the table

---

## Stack

| Layer | Choice |
| :--- | :--- |
| UI | SolidJS 2 + UI SDK + TypeScript 7 |
| Styling | Tailwind CSS 4 |
| Routing | `@solidjs/router` 2 |
| Storage | `@sqlite.org/sqlite-wasm` (Web Worker + OPFS) |
| Validation | Zod 4 |
| Build | Vite 8 + `vite-plugin-pwa` (Workbox) |
| Testing | Vitest 5, Solid Testing Library, Playwright and axe-core |
| Deploy | Cloudflare Pages via GitHub Actions |

---

## Quick Start

Use Node 26 and the pnpm version pinned in `package.json`. The build runs TypeScript 7
through the `typescript7` alias. ESLint still needs the TypeScript 6 JavaScript API.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # unit + seed validation tests
pnpm test:e2e     # Playwright against the production build
pnpm smoke        # production smoke: headers, service worker, offline
pnpm build        # production build
```

To run smoke and browser tests on a remote Podman host with SSH access, build first and run
`WEB_HARNESS_REMOTE=user@host pnpm test:e2e:container --prebuilt dist --with-smoke`.
The host receives the working tree and build. Reports come back to this checkout.

---

## Adding Games

Drop a JSON file into `data/seeds/`:

```json
{
  "game_id": "ticket-to-ride",
  "game_name": "Ticket to Ride",
  "game_description": "Route-building across North America, 2-5 players.",
  "filter_1_label": "Are you winning on routes?",
  "filter_1_yes_context": "route-lead",
  "filter_1_no_context": "route-trail",
  "filter_2_label": null,
  "filter_2_yes_context": null,
  "filter_2_no_context": null,
  "strategies": [
    {
      "phase": "Setup",
      "category": "Ticket Selection",
      "condition": "Choosing initial destination tickets",
      "strategy_detailed": "Keep the longest ticket you drew. Long routes score disproportionately and give you a backbone to build other routes around.",
      "strategy_stealth": ["Keep the longest ticket", "Build backbone first", "Aim for coast-to-coast"],
      "tags": ["TLDR", "Economy"],
      "context": null
    }
  ]
}
```

Run `pnpm test` to validate, then open a PR. CI must report `verdict` green to merge; on `main`, the `deploy` job ships the validated build.

Full schema spec: `tabletop-strategy-companion-spec.md`.

---

## Architecture

```
data/seeds/*.json
  → (build) import.meta.glob bundles into JS
  → (boot) seed.ts: version hash → UPSERT if changed → SQLite OPFS
  → (runtime) async createMemo → db.getStrategies() → prepareStrategies()
  → SolidJS signals drive re-render on phase/filter change
```

See `.claude/ARCHITECTURE_MAP.md` for full details.

---

## Project Structure

```
src/
├── views/          # GameLibrary, PreGameDashboard, LiveCompanion
├── components/     # StickyTopBar, ModeToggle, PhaseStepper, ActionAccordion, …
├── lib/            # Pure logic — strategy sort, filter, TLDR hoist
├── db/             # SQLiteTable ORM, Worker client, seed loader
├── hooks/          # use-confirmation (Promise-based dialog)
├── store/          # appState (study/stealth mode)
└── types/          # domain.ts — Game, Strategy, Phase, Tag
data/seeds/         # Game JSON files (Catan included)
public/_headers     # Cloudflare Pages CSP headers
```
