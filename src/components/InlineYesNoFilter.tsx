import { Toggle, ToggleGroup } from '@ui-sdk/solid/toggle'
import { For } from 'solid-js'

// `value` is an accessor (not a snapshot) so the parent's filters array stays
// referentially stable across toggles — <For> then patches the row in place
// instead of recreating it, which would drop focus from the tapped button.
export interface FilterControl {
  label: string
  value: () => 'yes' | 'no' | null
  onChange: (v: 'yes' | 'no' | null) => void
}

interface Props {
  filters: FilterControl[]
}

function FilterRow(props: FilterControl) {
  return (
    <div class="flex items-center justify-between gap-4 min-h-[44px]">
      <span class="text-sm text-[var(--text)] flex-1 leading-snug">{props.label}</span>
      <ToggleGroup class="choices" aria-label={props.label}
        value={props.value() ? [props.value()!] : []}
        onValueChange={([answer]) => props.onChange(answer === 'yes' || answer === 'no' ? answer : null)}>
        <Toggle value="yes">Yes</Toggle>
        <Toggle value="no">No</Toggle>
      </ToggleGroup>
    </div>
  )
}

export default function InlineYesNoFilter(props: Props) {
  return (
    <div class="px-4 py-2 space-y-1 border-b border-[var(--muted)]/20">
      <For each={props.filters}>
        {(f) => <FilterRow label={f.label} value={f.value} onChange={f.onChange} />}
      </For>
    </div>
  )
}
