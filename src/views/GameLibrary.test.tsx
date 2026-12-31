import { render, screen } from '@solidjs/testing-library'
import userEvent from '@testing-library/user-event'
import { createAgent } from '@ui-sdk/solid/agent'
import { describe, expect, it, vi } from 'vitest'
import GameLibrary from './GameLibrary'

const update = vi.hoisted(() => vi.fn())
vi.mock('virtual:pwa-register/solid', () => ({
  useRegisterSW: () => ({ needRefresh: [() => true], updateServiceWorker: update }),
}))
vi.mock('../db/seed', () => ({ seedsReady: Promise.resolve() }))
vi.mock('../db', () => ({
  db: {
    getAllGames: async () => [
      { game_id: 'catan', game_name: 'Catan', game_description: 'Resource trading' },
      { game_id: 'new', game_name: 'New game', game_description: 'Draft cards' },
    ],
  },
}))

describe('Game library', () => {
  it('exposes named controls and filters by description through the SDK', async () => {
    const agent = createAgent()
    render(() => <GameLibrary />)
    expect(await screen.findByRole('status')).toHaveTextContent('2 games')
    const labels = agent.snapshot().map((item) => item.label)
    expect(labels).toEqual(expect.arrayContaining(['Display mode', 'Search games', 'Reload']))
    const result = await agent.act({ steps: [
      { ref: 'Search games', action: 'setValue', args: ['trading'] },
    ] })
    expect(result.ok, result.error?.message).toBe(true)
    expect(screen.getByRole('status')).toHaveTextContent('1 game')
    expect(screen.getByRole('link')).toHaveAttribute('href', '/game/catan')
  })

  it('switches reading modes with the keyboard and reloads only on request', async () => {
    const user = userEvent.setup()
    render(() => <GameLibrary />)
    await screen.findByText('Catan')
    screen.getByRole('button', { name: 'Study' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Stealth' })).toHaveFocus()
    await user.keyboard(' ')
    expect(document.body).toHaveAttribute('data-mode', 'stealth')
    await user.click(screen.getByRole('button', { name: 'Study' }))
    expect(document.body).toHaveAttribute('data-mode', 'study')
    expect(update).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Reload' }))
    expect(update).toHaveBeenCalledWith(true)
  })
})
