import PhaseStepper from '../components/PhaseStepper'
import GameMark from '../components/GameMark'
import { Button } from '@ui-sdk/solid/button'
import { createMemo, createSignal, For, Show, Loading } from 'solid-js'
import { useNavigate, useParams } from '@solidjs/router'
import { db } from '../db'
import { seedsReady } from '../db/seed'
import { prepareStrategies } from '../lib/strategy'
import { useAppMode } from '../store/appState'
import StickyTopBar from '../components/StickyTopBar'
import TagBadges from '../components/TagBadges'

export default function PreGameDashboard() {
  const params = useParams()
  const navigate = useNavigate()
  const mode = useAppMode()
  const [selectedPhase, setActiveTab] = createSignal<string>('')

  const activeTab = () => selectedPhase() || game()?.phases[0] || ''
  const game = createMemo(async () => {
    const id = params.id!
    await seedsReady
    return db.getGame(id)
  })

  const strategies = createMemo(async () => {
    const id = params.id!
    await seedsReady
    return db.getStrategies(id)
  })

  const tldr = () =>
    (strategies() ?? []).filter((s) => s.tags.includes('TLDR'))

  // Same ordering pipeline as the live accordion: category alphabetical,
  // condition alphabetical, TLDR hoisted to the top of its category.
  const forTab = () => {
    const inPhase = (strategies() ?? []).filter((s) => s.phase === activeTab())
    return [...prepareStrategies(inPhase).values()].flat()
  }

  return (
    <div class="page">
      <StickyTopBar
        left={
          <Button
            onClick={() => navigate('/')}
            class="back"
            aria-label="Back to game library"
          >
            ← Library
          </Button>
        }
      />

      <Loading
        fallback={
          <p class="text-[var(--muted)] text-sm py-12 text-center">Loading…</p>
        }
      >
        <Show
          when={game()}
          fallback={
            <div class="px-4 py-16 text-center flex flex-col items-center gap-4">
              <p class="text-[var(--text)] font-semibold">Game not found</p>
              <Button
                onClick={() => navigate('/')}
                class="text-[var(--accent)] text-sm"
              >
                ← Back to library
              </Button>
            </div>
          }
        >
          {(g) => (
            <main class="overview">
              <div class="intro">
                <GameMark id={g().game_id} />
                <div>
                  <h1>{g().game_name}</h1>
                  <p class="text-sm text-[var(--muted)] mt-1">
                    {g().game_description}
                  </p>
                </div>
                <Button
                  onClick={() => navigate(`/game/${params.id}/play`)}
                  class="shrink-0 h-[44px] px-5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-semibold text-sm whitespace-nowrap"
                >
                  Start Game →
                </Button>
              </div>

              {/* TLDR list */}
              <Show when={tldr().length > 0}>
                <section class="keys">
                  <h2 class="text-xs font-semibold uppercase tracking-widest text-[var(--muted)] mb-3">
                    Key Strategies
                  </h2>
                  <ul class="space-y-2 list-none m-0 p-0">
                    <For each={tldr()}>
                      {(s) => (
                        <li class="text-sm">
                          <span>
                            <strong class="block">{s.condition}</strong>
                            <Show
                              when={mode() === 'study'}
                              fallback={
                                <span class="text-[var(--text)]/80">
                                  {s.strategy_stealth[0]}
                                </span>
                              }
                            >
                              {s.strategy_detailed}
                            </Show>
                          </span>
                        </li>
                      )}
                    </For>
                  </ul>
                </section>
              </Show>

              {/* Deep Dive phase tabs */}
              <section class="guide">
                <PhaseStepper
                  phases={g().phases}
                  currentPhase={activeTab()}
                  onPhaseChange={setActiveTab}
                  navStyle={g().nav_style}
                  overview
                />
                <div class="px-4 py-3 space-y-4">
                  <Show
                    when={forTab().length > 0}
                    fallback={
                      <p class="text-[var(--muted)] text-sm py-4">
                        No strategies for this phase.
                      </p>
                    }
                  >
                    <For each={forTab()}>
                      {(s) => (
                        <div class="text-sm">
                          <div class="text-xs text-[var(--muted)] uppercase tracking-wide mb-0.5">
                            {s.category}
                          </div>
                          <div class="font-medium text-[var(--text)]">
                            {s.condition}
                            <TagBadges tags={s.tags} />
                          </div>
                          <Show
                            when={mode() === 'study'}
                            fallback={
                              <ul class="space-y-1 list-none m-0 p-0 mt-1">
                                <For each={s.strategy_stealth}>
                                  {(bullet) => (
                                    <li class="flex gap-2 text-[var(--text)]/80">
                                      <span class="text-[var(--accent)] shrink-0">›</span>
                                      <span>{bullet}</span>
                                    </li>
                                  )}
                                </For>
                              </ul>
                            }
                          >
                            <div class="text-[var(--text)]/80 mt-1 leading-relaxed">
                              {s.strategy_detailed}
                            </div>
                          </Show>
                        </div>
                      )}
                    </For>
                  </Show>
                </div>
              </section>
            </main>
          )}
        </Show>
      </Loading>
    </div>
  )
}
