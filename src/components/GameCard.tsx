import GameMark from './GameMark'
import type { Game } from '../types/domain'

export default function GameCard(props: { game: Game }) {
  return (
    <a href={`/game/${props.game.game_id}`} class="game-card">
      <GameMark id={props.game.game_id} />
      <div>
        <h2>{props.game.game_name}</h2>
        <p class="text-sm text-[var(--muted)] mt-1 leading-snug">{props.game.game_description}</p>
      </div>
    </a>
  )
}
