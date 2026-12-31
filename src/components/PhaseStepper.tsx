import { Button } from '@ui-sdk/solid/button'
import { For } from 'solid-js'

interface Props {
  phases: string[]
  currentPhase: string
  onPhaseChange: (phase: string) => void
  overview?: boolean
  // 'arc' (default): phases are a linear progression — rendered as a stepper
  // (bottom-border tabs, aria-current="step"). 'modes': phases are non-linear
  // states the player freely switches between (a loop game) — rendered as
  // free-select pills with no progression affordance.
  navStyle?: 'arc' | 'modes'
}

export default function PhaseStepper(props: Props) {
  const isModes = () => props.navStyle === 'modes'
  let touchStartX = 0

  const handleTouchStart = (e: TouchEvent) => {
    touchStartX = e.touches[0].clientX
  }

  const handleTouchEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX
    if (Math.abs(dx) < 50) return
    const i = props.phases.indexOf(props.currentPhase)
    if (dx < 0 && i < props.phases.length - 1) props.onPhaseChange(props.phases[i + 1])
    if (dx > 0 && i > 0) props.onPhaseChange(props.phases[i - 1])
  }

  return (
    <nav
      class={isModes() ? 'phases modes' : 'phases'}
      aria-label={isModes() ? 'Game modes' : 'Game phases'}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <For each={props.phases}>
        {(phase) => {
          const active = () => props.currentPhase === phase
          return (
            <Button
              onClick={() => props.onPhaseChange(phase)}
              aria-current={active() ? (props.overview ? 'page' : isModes() ? 'true' : 'step') : undefined}
            >
              {phase}
            </Button>
          )
        }}
      </For>
    </nav>
  )
}
