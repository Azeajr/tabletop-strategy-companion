const marks: Record<string, [string, string]> = {
  '7-wonders': ['clay', 'M3 10 16 3l13 7H3Zm3 4v10m7-10v10m6-10v10m7-10v10M3 28h26'],
  backgammon: ['pine', 'M3 4h26v24H3z M3 4l4 16 4-16m1 24 4-16 4 16m1-24 4 16 4-16'],
  battleship: ['sea', 'M3 16h26l-6 8H9zM10 16V9h12v7M16 9V3m0 1h5M4 28q3-2 6 0t6 0 6 0 6 0'],
  catan: ['wheat', 'M16 2 28 9v14l-12 7-12-7V9z M9 16l7-6 7 6m-12-1v7h10v-7'],
  checkers: ['clay', 'M4 10a12 6 0 1 0 24 0 12 6 0 1 0-24 0v6a12 6 0 0 0 24 0v-6m0 6v6a12 6 0 0 1-24 0v-6'],
  clue: ['plum', 'M4 13a9 9 0 1 0 18 0 9 9 0 1 0-18 0m16 7 9 9M9 13q0-4 4-4'],
  codenames: ['pine', 'M3 7h26v18H3zM7 15a3 3 0 1 0 6 0 3 3 0 1 0-6 0m-1 6q4-5 8 0m4-8h7m-7 5h5'],
  'connect-4': ['sea', 'M3 5h26v21H3zM8 11h1m6 0h1m6 0h1M8 16h1m6 0h1m6 0h1M8 21h1m6 0h1m6 0h1'],
  'exploding-kittens': ['clay', 'M4 18 5 5l7 6h8l7-6 1 13q0 10-12 10T4 18Zm7-1v1m10-1v1m-6 4h2'],
  farkle: ['plum', 'M5 5h22v22H5zM10 10h1m10 0h1M10 22h1m10 0h1m-6-6h.5'],
  'guess-who': ['wheat', 'M6 3h20v26H6zM11 13a5 5 0 1 1 7 4q-2 1-2 3m0 4h.2'],
  monopoly: ['pine', 'M8 20 6 5q10-3 20 0l-2 15M8 16h16M3 21q13 7 26 0M8 20q8 3 16 0'],
  pandemic: ['sea', 'M11 4h10v7h7v10h-7v7H11v-7H4V11h7z'],
  risk: ['clay', 'M5 5l11-2 11 2v10q0 8-11 14Q5 23 5 15zM16 4v23M6 13h20'],
  sequence: ['plum', 'M10 8h16v21H10zM6 24 3 4l16-2m-1 11 4 6-4 5-4-5z'],
  stratego: ['sea', 'M7 28V4q5-3 10 0t10 0v13q-5 3-10 0T7 17m-4 11h9'],
  'terraforming-mars': ['clay', 'M4 16a12 12 0 1 0 24 0 12 12 0 1 0-24 0m1-4h10l4-4h5M5 20h4l4-4h14m-13 12 6-6h6'],
  'ticket-to-ride': ['pine', 'M7 5q9-4 18 0v18H7zM7 14h18M16 5v9m-5 5h1m8 0h1M10 23l-5 6m17-6 5 6M8 27h16'],
  'unstable-unicorns': ['plum', 'M5 28 18 3l7 25zM10 19l12-4M7 25l17-4M14 12l6-2'],
  wingspan: ['wheat', 'M5 28 23 10M9 24Q4 6 28 3q0 10-5 14l-6 1 3 2q-4 5-11 4z'],
}

export default function GameMark(props: { id: string }) {
  const mark = () => marks[props.id] ?? marks.farkle
  return (
    <svg class="game-mark" data-tone={mark()[0]} width="52" height="52" viewBox="0 0 32 32"
      fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <path d={mark()[1]} />
    </svg>
  )
}
