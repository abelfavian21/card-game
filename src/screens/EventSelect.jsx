import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import '../event-select.css'

// Event baru: tambahkan di sini dengan id, lalu daftarkan layarnya di App.jsx.
// Tanpa id berarti belum dibuka.
const EVENTS = [
  { id: 'momo', title: 'Gacha Momo', tag: 'Legendary rate up', art: 'momo-bg', pop: 'momo-pop', color: '#e61fd0',
    text: 'Buru Hoshino Momo. Peluang 2% tiap tarikan, pasti didapat paling lambat di tarikan ke-40.' },
  { id: 'anoman', title: 'Gacha Anoman', tag: 'Legenda Nusantara', art: 'anoman', color: '#d92b1f',
    text: 'Buru Anoman, sang kera putih dari legenda wayang Jawa. Peluang 2% tiap tarikan, pasti didapat paling lambat di tarikan ke-40.' },
  { title: 'Segera hadir', tag: 'Event 3', art: 'dagon', color: '#14b8a6', text: 'Event berikutnya sedang disiapkan.' },
  { title: 'Segera hadir', tag: 'Event 4', art: 'nero', color: '#f5c518', text: 'Event berikutnya sedang disiapkan.' },
  { title: 'Segera hadir', tag: 'Event 5', art: 'owl', color: '#6d4aff', text: 'Event berikutnya sedang disiapkan.' },
]

export default function EventSelect({ onBack, onOpen }) {
  const [sel, setSel] = useState(null)

  // Di layar sentuh tidak ada hover: ketukan pertama melebarkan, ketukan kedua masuk
  const click = (e, i) => {
    if (e.nativeEvent.pointerType === 'touch' && sel !== i) return setSel(i)
    if (EVENTS[i].id) onOpen(EVENTS[i].id)
    else setSel(i)
  }

  return (
    <div className="evs">
      <header>
        <button onClick={onBack}><Icon name="back" />Kembali</button>
        <h1>Pilih Event</h1>
      </header>
      <div className="evs-row" onPointerLeave={(e) => e.pointerType === 'mouse' && setSel(null)}>
        {EVENTS.map((ev, i) => (
          <button key={i} className={`evs-panel ${sel === i ? 'on' : ''} ${ev.id ? '' : 'locked'}`}
            style={{ '--c': ev.color, '--art': `url(/cards/${ev.art}.jpg)` }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setSel(i)}
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && setSel(i)}
            onClick={(e) => click(e, i)}>
            <span className="evs-art">{ev.pop && <img src={`/cards/${ev.pop}.webp`} alt="" />}</span>
            <span className="evs-num">{i + 1}</span>
            <span className="evs-info">
              <em>{ev.tag}</em>
              <b>{ev.title}</b>
              <span className="evs-more"><span>{ev.text}</span><strong>{ev.id ? 'Masuk ▶' : 'Terkunci'}</strong></span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
