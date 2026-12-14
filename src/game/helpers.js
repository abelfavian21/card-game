export function addBonus(state, { player, loc }, filter, amount) {
  const locations = state.locations.map((l, i) => {
    if (i !== loc) return l
    const side = l.cards[player].map((c) => (filter(c) ? { ...c, bonus: c.bonus + amount } : c))
    return { ...l, cards: l.cards.map((old, p) => (p === player ? side : old)) }
  })
  return { ...state, locations }
}

// Kurangi skor lawan di lokasi ini, dan catat tembakannya untuk dianimasikan
export function shoot(state, { player, loc, uid }, amount) {
  const locations = state.locations.map((l, i) => {
    if (i !== loc) return l
    const penalty = [...(l.penalty || [0, 0])]
    penalty[1 - player] += amount
    return { ...l, penalty }
  })
  return { ...state, locations, shots: [...(state.shots || []), { uid, loc, target: 1 - player }] }
}

// Semua kartu temanmu di lokasi ini (termasuk dirinya) dapat poin, ditandai basah, lalu catat pusarannya
export function flood(state, ctx, amount) {
  const next = addBonus(state, ctx, () => true, amount)
  const locations = next.locations.map((l, i) => (i !== ctx.loc ? l : {
    ...l,
    cards: l.cards.map((side, p) => (p !== ctx.player ? side : side.map((c) => ({ ...c, wet: true })))),
  }))
  return { ...next, locations, waves: [...(state.waves || []), { uid: ctx.uid, loc: ctx.loc }] }
}

// Ubah satu kartu di tangan jadi tiruan. Kalau tangan kosong, tiruannya jadi kartu baru.
export function transform(state, player, uid, cardId) {
  const players = state.players.map((p, i) => {
    if (i !== player) return p
    const hit = p.hand.some((c) => c.uid === uid)
    const hand = hit
      ? p.hand.map((c) => (c.uid === uid ? { uid, id: cardId, bonus: 0 } : c))
      : [...p.hand, { uid, id: cardId, bonus: 0 }]
    return { ...p, hand }
  })
  return { ...state, players }
}

// Supreme: catat tiruan yang menunggu. Target dan pilihan ditentukan di reducer.
export function mimic(state, ctx) {
  return { ...state, mimics: [...(state.mimics || []), ctx] }
}

// Astrid: genangi sisi pemiliknya di lokasi ini. Tidak menumpuk.
export function soak(state, { player, loc }) {
  const locations = state.locations.map((l, i) => {
    if (i !== loc) return l
    const pool = [...(l.pool || [false, false])]
    pool[player] = true
    return { ...l, pool }
  })
  return { ...state, locations }
}

// Owl: skor pemiliknya di semua lokasi bertambah
export function release(state, { player, uid }, amount) {
  const locations = state.locations.map((l) => {
    const boost = [...(l.boost || [0, 0])]
    boost[player] += amount
    return { ...l, boost }
  })
  return { ...state, locations, flights: [...(state.flights || []), { uid, player }] }
}

// Momo: klon berbungkus gelembung di lokasi acak yang masih kosong. Klon tidak memicu ability lagi.
export function summon(state, { player, uid }, bonus) {
  const open = state.locations.map((l, i) => (l.cards[player].length < 4 ? i : -1)).filter((i) => i >= 0)
  if (!open.length) return state
  const loc = open[Math.floor(Math.random() * open.length)]
  const copy = { uid: `${uid}-klon`, id: 'momo', bonus, clone: true }
  const locations = state.locations.map((l, i) =>
    i === loc ? { ...l, cards: l.cards.map((side, p) => (p === player ? [...side, copy] : side)) } : l)
  return { ...state, locations }
}
