import type { JSX } from '@solidjs/web'
import { AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from '@ui-sdk/solid/accordion'
import type { Tag } from '../types/domain'
import TagBadges from './TagBadges'

interface Props {
  value: string
  condition: string
  children: JSX.Element
  tags: Tag[]
}

// Keep the companion's up/down shortcuts alongside the SDK's Tab navigation.
function moveFocus(event: KeyboardEvent) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const button = event.currentTarget as HTMLButtonElement
  const group = button.closest('[data-slot="accordion"]')
  if (!group) return
  event.preventDefault()
  const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-condition-toggle]'))
  buttons[buttons.indexOf(button) + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
}

export default function ConditionToggle(props: Props) {
  return (
    <AccordionItem value={props.value} class="condition">
      <AccordionHeader>
        <AccordionTrigger data-condition-toggle="" onKeyDown={moveFocus}>
          <span>{props.condition}<TagBadges tags={props.tags} /></span>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m5 8 5 5 5-5" />
          </svg>
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel class="px-4 pb-4 text-sm">{props.children}</AccordionPanel>
    </AccordionItem>
  )
}
