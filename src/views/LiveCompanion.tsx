import SearchField from '../components/SearchField'
import { Button } from '@ui-sdk/solid/button'
import {
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
  Show,
  Loading,
} from 'solid-js'
import { useNavigate, useParams } from '@solidjs/router'
import { db } from '../db'
import { seedsReady } from '../db/seed'
import { filterByContext, resolveFilterContexts } from '../lib/strategy'
import StickyTopBar from '../components/StickyTopBar'
import PhaseStepper from '../components/PhaseStepper'
import InlineYesNoFilter from '../components/InlineYesNoFilter'
import ActionAccordion from '../components/ActionAccordion'

// Post to the registration's active worker, not serviceWorker.controller —
// after a hard reload the page is uncontrolled and controller is null even
// though an active SW (and possibly a waiting update) exists.
function postToServiceWorker(type: 'SESSION_ACTIVE' | 'SESSION_ENDED') {
  void navigator.serviceWorker
    ?.getRegistration()
    .then((reg) => reg?.active?.postMessage({ type }))
}

export default function LiveCompanion() {
  const params = useParams()
  const navigate = useNavigate()

  const [selectedPhase, setCurrentPhase] = createSignal<string>('')
  const [filter1, setFilter1] = createSignal<'yes' | 'no' | null>(null)
  const [filter2, setFilter2] = createSignal<'yes' | 'no' | null>(null)
  const [searchQuery, setSearchQuery] = createSignal('')
  // Stealth: collapse a phase to its TLDR strategies so the glance fits one
  // screen; this reveals the full set (with scroll). Reset on phase change.
  const [showAll, setShowAll] = createSignal(false)

  let wakeLock: WakeLockSentinel | null = null

  const acquireWakeLock = async () => {
    try {
      wakeLock = (await navigator.wakeLock?.request('screen')) ?? null
    } catch { /* unsupported or page hidden — non-fatal */ }
  }

  // The platform auto-releases the wake lock whenever the page is hidden
  // (app switch, notification shade); reacquire on return so the screen
  // keeps staying awake for the rest of the game.
  const reacquireOnVisible = () => {
    if (document.visibilityState === 'visible') void acquireWakeLock()
  }

  onSettled(() => {
    void acquireWakeLock()
    document.addEventListener('visibilitychange', reacquireOnVisible)
    postToServiceWorker('SESSION_ACTIVE')
  })

  onCleanup(() => {
    document.removeEventListener('visibilitychange', reacquireOnVisible)
    wakeLock?.release().catch(() => {})
    wakeLock = null
    postToServiceWorker('SESSION_ENDED')
  })

  const currentPhase = () => selectedPhase() || game()?.phases[0] || ''
  const game = createMemo(async () => {
    const id = params.id!
    await seedsReady
    return db.getGame(id)
  })

  const allStrategies = createMemo(async () => {
    const id = params.id!
    await seedsReady
    return db.getStrategies(id)
  })

  // The game's declared filters (those with a label), each paired with its
  // local yes/no signal. Drives both the filter UI and activeContexts.
  const filters = createMemo(() => {
    const g = game()
    if (!g) return []
    return [
      {
        label: g.filter_1_label,
        yesContext: g.filter_1_yes_context,
        noContext: g.filter_1_no_context,
        value: filter1,
        onChange: setFilter1,
      },
      {
        label: g.filter_2_label,
        yesContext: g.filter_2_yes_context,
        noContext: g.filter_2_no_context,
        value: filter2,
        onChange: setFilter2,
      },
    ].filter((f): f is typeof f & { label: string } => f.label !== null)
  })

  const activeContexts = createMemo((): string[] =>
    filters().flatMap((f) =>
      resolveFilterContexts(f.label, f.yesContext, f.noContext, f.value()),
    ),
  )

  const phaseStrategies = createMemo(() => {
    const q = searchQuery().toLowerCase().trim()
    const byPhase = (allStrategies() ?? []).filter((s) => s.phase === currentPhase())
    const byContext = filterByContext(byPhase, activeContexts())
    if (!q) return byContext
    return byContext.filter((s) => s.condition.toLowerCase().includes(q))
  })

  return (
    <div class="page live">
      <StickyTopBar
        left={
          <Button
            onClick={() => navigate(`/game/${params.id}`)}
            class="back"
            aria-label="Back to pre-game dashboard"
          >
            ← Dashboard
          </Button>
        }
      />

      <Loading
        fallback={
          <p class="text-[var(--muted)] text-sm py-12 text-center">
            Loading…
          </p>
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
            <main class="pb-4">
              <h1 class="live-title">{g().game_name}</h1>
              <PhaseStepper
                phases={g().phases}
                currentPhase={currentPhase()}
                onPhaseChange={(phase) => {
                  if (phase !== currentPhase()) setShowAll(false)
                  setCurrentPhase(phase)
                }}
                navStyle={g().nav_style}
              />

              <Show when={filters().length > 0}>
                <InlineYesNoFilter filters={filters()} />
              </Show>

              <div class="px-4 pt-2 pb-1">
                <SearchField label="Filter strategies" value={searchQuery()} onChange={setSearchQuery} />
              </div>

              <ActionAccordion
                strategies={phaseStrategies()}
                showAll={showAll()}
                onToggleShowAll={() => setShowAll((v) => !v)}
              />
            </main>
          )}
        </Show>
      </Loading>
    </div>
  )
}
