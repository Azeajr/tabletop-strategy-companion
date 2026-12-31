# Architecture Map

## Directory Structure

```
src/
├── App.tsx               # createRouter + Errored
├── index.tsx             # Entry point — storage.persist() + seedsReady kickoff + render
├── index.css             # Tailwind 4, UI SDK layer + active-mode aliases (--bg/--surface/--text/--muted/--accent)
├── test-setup.ts         # Vitest jsdom setup — MockWorker, localStorage, scrollIntoView, ResizeObserver
│
├── views/                # Page-level components (one per route)
│   ├── GameLibrary.tsx       # / — name and description search, GameCard grid, NetworkIndicator
│   ├── PreGameDashboard.tsx  # /game/:id — TLDR list, PhaseStepper, Start Game
│   └── LiveCompanion.tsx     # /game/:id/play — PhaseStepper + filter + accordion + wakeLock + session lock
│
├── components/           # Reusable UI components
│   ├── StickyTopBar.tsx      # Sticky header with left slot and ModeToggle
│   ├── ModeToggle.tsx        # Study and Stealth UI SDK toggle group
│   ├── PhaseStepper.tsx      # Shared phase controls for dashboard and live play
│   ├── ActionAccordion.tsx   # Single UI SDK accordion across categories
│   ├── ConditionToggle.tsx   # Accordion item with up/down keyboard shortcuts
│   ├── InlineYesNoFilter.tsx # Binary filter toggles — ephemeral, appends context to query
│   ├── GameCard.tsx          # Game link with description and GameMark
│   ├── GameMark.tsx          # Decorative SVG by game ID
│   ├── SearchField.tsx       # Named UI SDK search input
│   └── NetworkIndicator.tsx  # Ghost offline icon (footer, landing only)
│
├── store/
│   └── appState.ts       # appMode signal ('study'|'stealth') + toggle + localStorage + data-mode sync
│
├── hooks/
│   └── use-confirmation.ts  # Promise-based context confirmation dialog
│
├── lib/
│   ├── strategy.ts       # Pure logic: resolveFilterContexts, filterByContext, groupByCategory, hoistTLDR, prepareStrategies
│   └── strategy.test.ts  # Unit tests for all lib/strategy functions
│
├── db/
│   ├── schema.ts         # Zod schemas: GameSeedSchema, StrategySchema, PhaseEnum, TagEnum
│   ├── schema.test.ts    # @vitest-environment node — validates all data/seeds/*.json against Zod
│   ├── sql-schema.ts     # SQL DDL: games, strategies, meta tables + indexes + ADDITIVE_MIGRATIONS
│   ├── index.ts          # TabletopDB class — SQLiteTable instances + query helpers + dbReady export
│   ├── seed.ts           # import.meta.glob seed loader — djb2 version hash, skip if unchanged
│   ├── sqlite-client.ts  # PROD: Worker RPC client — 10s timeout, reentrant transactions
│   ├── sqlite-test-client.ts # TEST: in-process sqlite-wasm (no Worker, no OPFS)
│   ├── sqlite-table.ts   # Generic SQLiteTable<T> ORM — where/orderBy/add/put/delete/count
│   └── sqlite.worker.ts  # Web Worker — OPFS SAH pool with 10-retry fallback to in-memory
│
└── types/
    └── domain.ts         # Canonical TS interfaces: Game, Strategy (id?), Phase, Tag, AppMode

data/
└── seeds/                # JSON seed files — one per game, validated by Zod at boot and in CI
    └── catan.json        # 16 strategies, all 4 phases, context-aware filter (leading/trailing)

public/
└── _headers              # Cloudflare Pages CSP + X-Content-Type-Options + Referrer-Policy

scripts/                  # (empty — seed validation runs via src/db/schema.test.ts)
```

## Data Flow

```
data/seeds/*.json
  → (build time) import.meta.glob bundles into JS chunks
  → (boot) seed.ts: djb2 hash → compare vs meta table → UPSERT if changed
  → (runtime) db.getStrategies(gameId) → SQLiteTable.where().toArray()
  → (reactive) prepareStrategies(strategies, activeContexts)
      → filterByContext → groupByCategory → sort alphabetical → hoistTLDR
  → SolidJS createMemo drives ActionAccordion re-render on phase/filter change
```

## DB Initialization Chain

```
index.tsx
  import './db/seed'           ← side-effect: starts seedsReady promise chain
  navigator.storage.persist()  ← prevent OPFS eviction

seed.ts
  seedsReady = dbReady.then(() => runSeedInit(db))

sqlite-client.ts (prod)  /  sqlite-test-client.ts (vitest alias)
  sqliteClient.ready = Worker 'init' message → OPFS SAH pool or fallback in-memory

Views use async createMemo under Loading boundaries, e.g. createMemo(() => seedsReady.then(() => db.getX()))
```

## Theming

Study mode follows the system light or dark preference. Stealth sets
`data-mode="stealth"` on `<body>` to override both schemes with amber on black.
Use the shared tokens in `src/index.css`, including `--on-accent` for text on accent fills.

## Test Architecture

| Layer | Files | Runner |
|-------|-------|--------|
| Unit (pure logic) | `src/lib/strategy.test.ts` | Vitest + jsdom |
| Seed validation | `src/db/schema.test.ts` | Vitest + node (reads filesystem) |
| Vitest alias | `sqlite-client` → `sqlite-test-client` | No Worker, in-process SQLite |

Coverage threshold: 80% on `src/lib/**`, `src/views/**`, `src/store/**`.

## PWA / Service Worker

`vite-plugin-pwa` — `registerType: 'prompt'`, `skipWaiting: false`, `clientsClaim: false`.

- `.wasm` → CacheFirst, 1-year TTL
- `data/seeds/*.json` → StaleWhileRevalidate
- Session lock: `LiveCompanion` posts `SESSION_ACTIVE` / `SESSION_ENDED` to the registration's active SW; the SW persists the flag in Cache Storage (`session-lock`) because the waiting SW — which receives `SKIP_WAITING` — is a separate instance, and idle SWs are killed mid-game. Stale locks expire after 8h and are cleared on activate.
- `navigator.wakeLock.request('screen')` on LiveCompanion mount, released on cleanup

## Key Invariants

- Only one `ConditionToggle` open at a time — single-selection UI SDK accordion in `ActionAccordion`
- All text wraps — `text-overflow: ellipsis` **forbidden**
- Every interactive element: min `44px × 44px` tap target
- Phase sort: Setup(0) → Early Game(1) → Mid-Game(2) → End-Game(3) — never alphabetical
- TLDR-tagged strategies always hoisted to top of their category group
- Condition order: by explicit `order` (lower first), then condition alphabetical as the tiebreak; TLDR hoisted above both
- Category order: by the smallest `order` among its members, then alphabetical. Every legacy seed omits `order` (defaults 0), so the rule collapses to the historical "category + condition alphabetical" — only seeds that set `order` reorder
- Game `nav_style`: `arc` (default) ⇒ phases are a linear progression, rendered as a stepper (aria-current="step"); `modes` ⇒ phases are non-linear states the player freely switches between (a loop game — e.g. battleship's Searching ↔ Targeting), rendered as free-select pill tabs. Both styles read the same `phases` array; only PhaseStepper's presentation differs
- Non-TLDR tags render as inline badges on each condition (`TagBadges`); TLDR is conveyed by hoist + the dashboard Key Strategies list, never a badge
- Stealth collapses each phase to its TLDR strategies by default (`ActionAccordion`); a "show all (N)" toggle reveals the rest and the page scrolls whenever needed. `showAll` lives in `LiveCompanion` and resets on phase change. A phase with no TLDRs shows all. Study mode is unaffected (always shows all)
- Stealth row budget: a phase's collapsed view (category headers + condition rows) must be ≤ 8 — enforced by `schema.test`. A dense phase earns its place via a TLDR (which collapses it) or by being small/split
- Total app footprint must stay under 15 MB (currently ~1.6 MB precache)

---

**Last Updated**: 2026-06-10
