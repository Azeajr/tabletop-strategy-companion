import { Input } from '@ui-sdk/solid/input'

export default function SearchField(props: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div class="search-field">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="10" cy="10" r="7" />
        <path d="M15 15l6 6" />
      </svg>
      <Input type="search" aria-label={props.label} placeholder={props.label + '…'}
        value={props.value} onValueChange={props.onChange} />
    </div>
  )
}
