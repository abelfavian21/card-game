import { useEffect, useState } from 'react'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import { CARDS, byId } from '../game/cards.js'
import { DECK_SIZE, explain, fetchActiveSlot, fetchDecks, fetchOwned, saveDeck, setActiveDeck } from '../lib/api.js'

const SLOTS = [1, 2, 3]
const view = (id) => ({ uid: `deck-${id}`, id, bonus: 0 })

export default function DeckBuilder({ onBack }) {
  const [decks, setDecks] = useState(null) // { slot: { name, cards } }
  const [owned, setOwned] = useState([])
  const [active, setActive] = useState(1)
  const [slot, setSlot] = useState(1)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState({ type: '', text: '' })

  useEffect(() => {
    let alive = true
    Promise.all([fetchDecks(), fetchOwned(), fetchActiveSlot()]).then(([d, o, p]) => {
      if (!alive) return
      const error = d.error || o.error || p.error
      if (error) return setNotice({ type: 'error', text: explain(error) })
      const all = Object.fromEntries(SLOTS.map((s) => [s, { name: `Deck ${s}`, cards: [] }]))
      for (const x of d.data) all[x.slot] = { name: x.name, cards: x.cards.filter((id) => byId[id]) }
      setDecks(all)
      setOwned(o.data.map((r) => r.card_id))
      setActive(p.data.active_deck)
      setSlot(p.data.active_deck)
    })
    return () => { alive = false }
  }, [])

  const deck = decks?.[slot]
  const full = deck?.cards.length === DECK_SIZE
  const update = (patch) => {
    setDecks((all) => ({ ...all, [slot]: { ...all[slot], ...patch } }))
    setNotice({ type: '', text: '' })
  }
  const add = (id) => !full && !deck.cards.includes(id) && update({ cards: [...deck.cards, id] })
  const remove = (id) => update({ cards: deck.cards.filter((c) => c !== id) })

  const save = async (use) => {
    setBusy(true)
    let { error } = await saveDeck(slot, deck.name, deck.cards)
    if (!error && use) ({ error } = await setActiveDeck(slot))
    setBusy(false)
    if (error) return setNotice({ type: 'error', text: explain(error) })
    if (use) setActive(slot)
    setNotice({ type: 'ok', text: use ? 'Deck disimpan dan dipakai.' : 'Deck disimpan.' })
  }

  const byCost = (a, b) => byId[a].cost - byId[b].cost || byId[a].name.localeCompare(byId[b].name)

  return (
    <div className="collection deck-builder">
      <header className="hud">
        <button className="icon-btn" aria-label="Kembali ke lobby" onClick={onBack}><Icon name="back" /></button>
        <h1>Atur deck</h1>
        <span>{deck ? `${deck.cards.length}/${DECK_SIZE}` : '…'}</span>
      </header>

      {notice.text && <p className={`auth-msg ${notice.type}`} role="status">{notice.text}</p>}

      {deck && (
        <>
          <div className="shop-tabs">
            {SLOTS.map((s) => (
              <button key={s} className={s === slot ? 'on' : ''} disabled={busy} onClick={() => { setSlot(s); setNotice({ type: '', text: '' }) }}>
                {decks[s].name || `Deck ${s}`}{s === active ? ' ✓' : ''}
              </button>
            ))}
          </div>

          <div className="deck-actions">
            <input value={deck.name} maxLength={20} aria-label="Nama deck" onChange={(e) => update({ name: e.target.value })} />
            <button className="close" disabled={busy} onClick={() => save(false)}>Simpan</button>
            <button className="close ok" disabled={busy || !full} onClick={() => save(true)}>Simpan & pakai</button>
          </div>

          <h2>Isi deck (klik untuk keluarkan)</h2>
          <div className="grid">
            {[...deck.cards].sort(byCost).map((id) => (
              <Card key={id} card={view(id)} title={byId[id].text} onClick={() => remove(id)} />
            ))}
            {Array.from({ length: DECK_SIZE - deck.cards.length }, (_, i) => <span key={i} className="deck-empty">+</span>)}
          </div>

          <h2>Koleksimu (klik untuk tambahkan)</h2>
          <div className="grid">
            {CARDS.map((c) => c.id).filter((id) => owned.includes(id) && !deck.cards.includes(id)).sort(byCost).map((id) => (
              <div key={id} className={`owned ${full ? 'missing' : ''}`}>
                <Card card={view(id)} title={byId[id].text} onClick={() => add(id)} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
