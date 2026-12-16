import { useEffect, useRef, useState } from 'react'
import Card from './Card.jsx'
import { byId } from '../game/cards.js'
import { RARITY, fetchCatalog } from '../lib/api.js'
import '../pack.css'

// cards: [{ id, fresh }] hasil gacha (sudah ditentukan server)
// art/pop = gambar pack, theme = kelas tema tambahan (mis. 'pk-anoman'), back = lambang punggung kartu
export default function PackOpening({ cards, art = 'momo-bg', pop = 'momo-pop', theme = '', back = '★', onClose }) {
  const [cut, setCut] = useState(0) // 0..1
  const [stage, setStage] = useState('pack') // pack -> tear -> cards
  const [rarity, setRarity] = useState({})
  const [open, setOpen] = useState(() => new Set())
  const start = useRef(null)

  useEffect(() => {
    fetchCatalog().then(({ data }) => data && setRarity(Object.fromEntries(data.map((c) => [c.id, c.rarity]))))
  }, [])

  useEffect(() => {
    if (stage !== 'tear') return
    const t = setTimeout(() => setStage('cards'), 800)
    return () => clearTimeout(t)
  }, [stage])

  const finish = () => { setCut(1); setStage('tear'); navigator.vibrate?.(40) }

  // swipe boleh dari kiri atau kanan; selesai setelah melewati 75% lebar pack
  const down = (e) => { if (stage !== 'pack') return; e.currentTarget.setPointerCapture(e.pointerId); start.current = e.clientX }
  const move = (e) => {
    if (start.current === null || stage !== 'pack') return
    const p = Math.min(1, Math.abs(e.clientX - start.current) / e.currentTarget.offsetWidth)
    setCut(p)
    if (p >= 0.75) { start.current = null; finish() }
  }
  const up = () => { if (start.current !== null) { start.current = null; setCut(0) } }

  const flip = (i) => setOpen((s) => new Set(s).add(i))
  const allOpen = open.size === cards.length

  return (
    <div className={`pk ${theme}`} role="dialog" aria-modal="true" aria-label="Buka pack">
      {stage !== 'cards' ? (
        <>
          <div className={`pk-pack ${stage}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            {['top', 'body'].map((part) => (
              <div key={part} className={`pk-part ${part}`} style={{ '--art': `url(/cards/${art}.jpg)` }}>
                <img src={`/cards/${pop}.webp`} alt="" draggable="false" />
                <b>LEGENDARY</b><span>{cards.length} KARTU</span>
              </div>
            ))}
            <div className="pk-line"><i style={{ width: `${cut * 100}%` }} /></div>
          </div>
          <p className="pk-hint">✂ Geser di garis untuk memotong pack</p>
          <button className="pk-btn" onClick={finish} disabled={stage !== 'pack'}>Buka langsung</button>
        </>
      ) : (
        <>
          <div className={`pk-cards n${cards.length}`}>
            {cards.map(({ id, fresh }, i) => {
              const r = rarity[id]
              return (
                <button key={i} className={`pk-card ${open.has(i) ? 'open' : ''} ${r || ''}`} style={{ '--c': RARITY[r]?.color || '#fff', '--d': `${i * 0.1}s` }}
                  onClick={() => flip(i)} aria-label={open.has(i) ? byId[id].name : `Balik kartu ${i + 1}`}>
                  <span className="pk-flip">
                    <span className="pk-back">{back}</span>
                    <span className="pk-front"><Card card={{ uid: `pk-${i}`, id, bonus: 0 }} tabIndex={-1} /></span>
                  </span>
                  {open.has(i) && <small>{fresh && <em>BARU </em>}{byId[id].name}</small>}
                </button>
              )
            })}
          </div>
          <button className="pk-btn" autoFocus onClick={allOpen ? onClose : () => setOpen(new Set(cards.map((_, i) => i)))}>
            {allOpen ? 'Selesai' : 'Balik semua'}
          </button>
        </>
      )}
    </div>
  )
}
