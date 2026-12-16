import { CARDS, byId } from './cards.js'
import { botTurn } from './bot.js'
import { addBonus, transform } from './helpers.js'

export const MAX_TURN = 6
export const MAX_PER_SIDE = 4

const shuffle = (a) => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

const HAND_SIZE = 4
const MAX_HAND = 7

// Deck 12 kartu unik (aturan Marvel Snap), diacak tiap pertandingan
const makePlayer = (p, ids, fair) => {
  let order = shuffle(ids)
  // Mode tes: Supreme langsung ada di tangan awalmu
  if (p === 0 && !fair && isTest()) {
    const first = ['momo', 'owl', 'astrid', 'lycros', 'supreme']
    order = [...first, ...order.filter((id) => !first.includes(id))].slice(0, 12)
  }
  const size = p === 0 && !fair && isTest() ? 5 : HAND_SIZE
  const deck = order.map((id, i) => ({ uid: `${p}-${i}`, id, bonus: 0 }))
  return { hand: deck.slice(0, size), deck: deck.slice(size), energy: 1 }
}
const randomDeck = () => shuffle(CARDS.map((c) => c.id)).slice(0, 12)

// Kartu berpoin terbesar di sisa dek (kalau seri, yang energinya lebih mahal)
const strongest = (deck) => [...deck].sort((a, b) => byId[b.id].power - byId[a.id].power || byId[b.id].cost - byId[a.id].cost)[0]

// Selesaikan tiruan: bot memilih acak, pemain diminta memilih
function resolveMimics(state) {
  let s = { ...state, mimics: [], choose: null }
  for (const m of state.mimics || []) {
    const target = strongest(s.players[1 - m.player].deck)
    if (!target) continue
    const hand = s.players[m.player].hand
    if (m.player === 0 && hand.length) s = { ...s, choose: { source: m.uid, loc: m.loc, cardId: target.id } }
    else {
      const pick = hand[Math.floor(Math.random() * hand.length)]
      const uid = pick?.uid || `${m.uid}-copy`
      s = transform(s, m.player, uid, target.id)
      if (m.player === 0) s.cloned = { source: m.uid, loc: m.loc, uid, cardId: target.id }
    }
  }
  return s
}

// Mode tes: buka dengan ?tes di ujung alamat untuk energi 20
const isTest = () => globalThis.location?.search?.includes('tes')
const testEnergy = () => (globalThis.location?.search?.includes('tes') ? 20 : null)

export const newRankedGame = (deckIds) => newGame(deckIds, true)

export const newGame = (deckIds, fair = false) => ({
  deckIds,
  fair,
  turn: 1,
  over: false,
  players: [{ ...makePlayer(0, deckIds, fair), energy: (!fair && testEnergy()) || 1 }, makePlayer(1, randomDeck())], // 0 = kamu, 1 = bot
  locations: ['Candi', 'Hutan', 'Pantai'].map((name) => ({ name, cards: [[], []] })),
  pending: [], // kartu yang ditaruh giliran ini, belum dibuka
})

export function play(state, player, uid, loc) {
  const p = state.players[player]
  const card = p.hand.find((c) => c.uid === uid)
  if (state.over || !card) return state
  const cost = byId[card.id].cost
  if (cost > p.energy || state.locations[loc].cards[player].length >= MAX_PER_SIDE) return state

  const players = state.players.map((x, i) =>
    i === player ? { ...x, energy: x.energy - cost, hand: x.hand.filter((c) => c.uid !== uid) } : x)
  const locations = state.locations.map((l, i) =>
    i === loc ? { ...l, cards: l.cards.map((side, j) => (j === player ? [...side, card] : side)) } : l)
  return { ...state, players, locations, pending: [...state.pending, { player, loc, uid }] }
}

export const powerOf = (c) => {
  const d = byId[c.id]
  if (c.evolved && d.soloPower) return d.soloPower + c.bonus
  return (d.power + c.bonus) * (c.evolved ? 2 : 1)
}

// Tandai kartu yang berevolusi karena sisinya sudah penuh
const evolve = (state) => ({
  ...state,
  locations: state.locations.map((l) => ({
    ...l,
    cards: l.cards.map((side) => side.map((c) => {
      // Anoman: aktif hanya kalau dia satu-satunya kartu di sisinya, dan mati lagi kalau ada kartu lain
      if (byId[c.id].soloPower) {
        const on = side.length === 1
        return !!c.evolved === on ? c : { ...c, evolved: on }
      }
      return byId[c.id].evolveWhenFull && side.length >= MAX_PER_SIDE && !c.evolved ? { ...c, evolved: true } : c
    })),
  })),
})
export const sidePower = (loc, player) =>
  Math.max(0, loc.cards[player].reduce((n, c) => n + powerOf(c), 0) - (loc.penalty?.[player] || 0) + (loc.boost?.[player] || 0))

export function winner(state) {
  let wins = [0, 0]
  let total = [0, 0]
  for (const l of state.locations) {
    const [a, b] = [sidePower(l, 0), sidePower(l, 1)]
    total = [total[0] + a, total[1] + b]
    if (a > b) wins[0]++
    if (b > a) wins[1]++
  }
  const [a, b] = wins[0] !== wins[1] ? wins : total
  return a > b ? 0 : b > a ? 1 : null
}

// Lycros hanya berburu di giliran ia dikeluarkan: 1 kartu lawan yang ditaruh di lokasinya pada giliran itu (sebelum ability-nya aktif)
function hunt(state) {
  let s = state
  const kills = []
  for (const [loc] of state.locations.entries()) {
    for (const player of [0, 1]) {
      for (const hunter of state.locations[loc].cards[player]) {
        if (!byId[hunter.id].hunter || !state.pending.some((m) => m.uid === hunter.uid) || !s.locations[loc].cards[player].some((c) => c.uid === hunter.uid)) continue
        const foe = 1 - player
        const fresh = s.pending.filter((m) => m.loc === loc && m.player === foe)
        if (!fresh.length) continue
        const move = fresh[Math.floor(Math.random() * fresh.length)]
        const victim = s.locations[loc].cards[foe].find((c) => c.uid === move.uid)
        kills.push({ key: victim.uid, by: hunter.uid, loc, player: foe, cardId: victim.id })
        s = {
          ...s,
          pending: s.pending.filter((m) => m !== move),
          locations: s.locations.map((l, i) => (i !== loc ? l : {
            ...l, cards: l.cards.map((side, p) => (p !== foe ? side : side.filter((c) => c.uid !== victim.uid))),
          })),
        }
      }
    }
  }
  return { ...s, kills }
}

function endTurn(state) {
  let s = hunt(botTurn(state))
  for (const move of s.pending) {
    const card = s.locations[move.loc].cards[move.player].find((c) => c.uid === move.uid)
    // Genangan Astrid: kartu yang dibuka sesudahnya di sisi yang tergenang +2
    if (s.locations[move.loc].pool?.[move.player]) s = addBonus(s, move, (x) => x.uid === move.uid, 2)
    const effect = byId[card.id].onReveal
    if (effect) s = effect(s, move)
  }
  if (s.turn === MAX_TURN) return { ...s, pending: [], over: true }

  const turn = s.turn + 1
  const players = s.players.map((p, i) => {
    const draw = p.hand.length < MAX_HAND ? 1 : 0
    return {
      hand: [...p.hand, ...p.deck.slice(0, draw)],
      deck: p.deck.slice(draw),
      energy: (i === 0 && !s.fair && testEnergy()) || turn,
    }
  })
  return resolveMimics({ ...s, turn, players, pending: [] })
}

export function reducer(state, action) {
  switch (action.type) {
    case 'CLONE': {
      const { choose } = state
      if (!choose || !state.players[0].hand.some((c) => c.uid === action.uid)) return state
      const next = transform(state, 0, action.uid, choose.cardId)
      return { ...next, choose: null, cloned: { source: choose.source, loc: choose.loc, uid: action.uid, cardId: choose.cardId } }
    }
    case 'PLAY': if (state.choose) return state; return evolve(play(state, 0, action.uid, action.loc))
    case 'END_TURN': return state.over || state.choose ? state : evolve(endTurn(state))
    case 'RESET': return newGame(state.deckIds)
    default: return state
  }
}
