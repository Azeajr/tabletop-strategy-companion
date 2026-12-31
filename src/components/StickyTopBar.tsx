import type { JSX } from '@solidjs/web'
import ModeToggle from './ModeToggle'

export default function StickyTopBar(props: { left: JSX.Element }) {
  return (
    <header class="top-bar">
      <div class="flex items-center min-w-0">{props.left}</div>
      <ModeToggle />
    </header>
  )
}
