import SearchField from '../components/SearchField'
import { Button } from '@ui-sdk/solid/button'
import { createMemo, createSignal, For, Show, Loading } from 'solid-js'
import { useRegisterSW } from 'virtual:pwa-register/solid'
import { db } from '../db'
import { seedsReady } from '../db/seed'
import StickyTopBar from '../components/StickyTopBar'
import GameCard from '../components/GameCard'
import NetworkIndicator from '../components/NetworkIndicator'

export default function GameLibrary() {
  const [query, setQuery] = createSignal('')
  const { needRefresh: needRefreshSignal, updateServiceWorker } = useRegisterSW()
  const [needRefresh] = needRefreshSignal

  const games = createMemo(async () => {
    await seedsReady
    return db.getAllGames()
  })

  const filtered = createMemo(() => {
    const q = query().toLowerCase().trim()
    const all = games() ?? []
    if (!q) return all
    return all.filter(
      (g) =>
        g.game_name.toLowerCase().includes(q) ||
        g.game_description.toLowerCase().includes(q),
    )
  })

  return (
    <div class="page library">
      <StickyTopBar
        left={
          <span class="brand"><img src="/favicon.svg" width="32" height="32" alt="" />Tabletop</span>
        }
      />

      <Show when={needRefresh()}>
        <div class="flex items-center justify-between gap-4 px-4 py-2 bg-[var(--accent)] text-[var(--on-accent)] text-sm">
          <span>Update available</span>
          <Button
            onClick={() => updateServiceWorker(true)}
            class="font-semibold underline shrink-0"
          >
            Reload
          </Button>
        </div>
      </Show>

      <main class="px-4 pb-4">
        <div class="library-tools">
          <h1>Game library</h1>
          <SearchField label="Search games" value={query()} onChange={setQuery} />
        </div>

        <Loading
          fallback={
            <p class="text-[var(--muted)] text-sm py-12 text-center">
              Loading games…
            </p>
          }
        >
          <Show
            when={(games()?.length ?? 0) > 0}
            fallback={
              <p class="text-[var(--muted)] text-sm py-12 text-center">
                No games loaded yet.
              </p>
            }
          >
            <Show
              when={filtered().length > 0}
              fallback={
                <p role="status" class="text-[var(--muted)] text-sm py-12 text-center">
                  No games match your search.
                </p>
              }
            >
              <p class="count" role="status">{filtered().length} {filtered().length === 1 ? 'game' : 'games'}</p>
              <div class="shelf">
                <For each={filtered()}>
                  {(game) => <GameCard game={game} />}
                </For>
              </div>
            </Show>
          </Show>
        </Loading>
      </main>

      <footer class="px-4 pb-4 flex justify-center">
        <NetworkIndicator />
      </footer>
    </div>
  )
}
