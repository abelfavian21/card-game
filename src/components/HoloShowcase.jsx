import { useEffect, useState } from 'react'
import Card from './Card.jsx'
import { CARDS } from '../game/cards.js'

// Semua kartu bergambar otomatis ikut tampil
const HEROES = ['noa', 'nero', 'robocop', 'dagon', 'skulltron'].map((id) => CARDS.find((c) => c.id === id))

export default function HoloShowcase() {
  const [index, setIndex] = useState(0)
  const hero = HEROES[index]

  useEffect(() => {
    const timer = setTimeout(() => setIndex((i) => (i + 1) % HEROES.length), 4000)
    return () => clearTimeout(timer)
  }, [index])

  return (
    <div className="showcase">
      <div className="stage">
        <i className="beam" />
        <div className="holo-card" key={hero.id}>
          <Card card={{ uid: `holo-${hero.id}`, id: hero.id, bonus: 0 }} tabIndex={-1} />
          <i className="scan" />
        </div>
      </div>
      <div className="projector"><i /><i /><i /></div>
      <div className="dots">
        {HEROES.map((c, i) => (
          <button key={c.id} className={i === index ? 'on' : ''} aria-label={`Tampilkan ${c.name}`} onClick={() => setIndex(i)} />
        ))}
      </div>
    </div>
  )
}
