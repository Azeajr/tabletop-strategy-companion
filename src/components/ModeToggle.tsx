import { Toggle, ToggleGroup } from '@ui-sdk/solid/toggle'
import { useAppMode, toggleAppMode } from '../store/appState'

export default function ModeToggle() {
  const mode = useAppMode()
  return (
    <ToggleGroup class="choices" aria-label="Display mode" deselectable={false}
      value={[mode()]} onValueChange={([next]) => { if (next !== mode()) toggleAppMode() }}>
      <Toggle value="study">Study</Toggle>
      <Toggle value="stealth">Stealth</Toggle>
    </ToggleGroup>
  )
}
