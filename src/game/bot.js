import { play, MAX_PER_SIDE } from './reducer.js'

// Bot sederhana: taruh kartu acak yang energinya cukup
export function botTurn(state) {
  let s = state
  for (const card of [...state.players[1].hand].sort(() => Math.random() - 0.5)) {
    const open = [0, 1, 2].filter((i) => s.locations[i].cards[1].length < MAX_PER_SIDE)
    if (!open.length) break
    s = play(s, 1, card.uid, open[Math.floor(Math.random() * open.length)])
  }
  return s
}
