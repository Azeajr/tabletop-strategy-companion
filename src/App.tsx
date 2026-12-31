import { Button } from '@ui-sdk/solid/button'
import { Errored } from 'solid-js'
import { createRouter } from '@solidjs/router'
import GameLibrary from './views/GameLibrary'
import PreGameDashboard from './views/PreGameDashboard'
import LiveCompanion from './views/LiveCompanion'

const Router = createRouter({
  routes: [
    { path: '/', component: GameLibrary },
    { path: '/game/:id', component: PreGameDashboard },
    { path: '/game/:id/play', component: LiveCompanion },
  ],
})

export default function App() {
  return (
    <Errored
      fallback={(err, reset) => (
        <div class="flex flex-col items-center justify-center min-h-svh px-6 text-center gap-4">
          <p class="text-[var(--text)] font-semibold text-lg">Failed to initialize database</p>
          <p class="text-[var(--muted)] text-sm">{err() instanceof Error ? String(err()) : 'Unknown error'}</p>
          <Button
            onClick={reset}
            class="h-[44px] px-5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-sm font-semibold"
          >
            Retry
          </Button>
        </div>
      )}
    >
      <Router />
    </Errored>
  )
}
