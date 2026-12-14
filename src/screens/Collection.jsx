import { useEffect, useState } from 'react'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import { CARDS } from '../game/cards.js'
import { fetchOwned } from '../lib/api.js'

export default function Collection({ onBack }) {
  const [picked, setPicked] = useState(CARDS[0].id)
  const [owned, setOwned] = useState(null) // { id: jumlah }, null = masih memuat
  const info = CARDS.find((c) => c.id === picked)

  useEffect(() => {
    let alive = true
    fetchOwned().then(({ data }) => alive && setOwned(Object.fromEntries((data || []).map((r) => [r.card_id, r.qty]))))
    return () => { alive = false }
  }, [])

  const have = (id) => owned?.[id] || 0
  const total = owned ? CARDS.filter((c) => have(c.id)).length : 0

  return (
    <div className="collection">
      <header className="hud">
        <button className="icon-btn" aria-label="Kembali ke lobby" onClick={onBack}><Icon name="back" /></button>
        <h1>Koleksi kartu</h1>
        <span>{owned ? `${total}/${CARDS.length} kartu` : '…'}</span>
      </header>
      <div className="grid">
        {CARDS.map((c) => (
          <div key={c.id} className={`owned ${owned && !have(c.id) ? 'missing' : ''}`}>
            <Card card={{ uid: `col-${c.id}`, id: c.id, bonus: 0 }} selected={picked === c.id} onClick={() => setPicked(c.id)} />
            {have(c.id) > 1 && <em className="qty">×{have(c.id)}</em>}
          </div>
        ))}
      </div>
      <div className="info detail" aria-live="polite">
        <b>{info.name}</b> · Energi {info.cost} · Poin {info.power}{owned && !have(info.id) && ' · Belum dimiliki'}
        <p>{info.text || 'Tidak punya ability.'}</p>
      </div>
    </div>
  )
}
