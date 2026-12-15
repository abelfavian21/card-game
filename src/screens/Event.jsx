import { useEffect, useState } from 'react'
import PackOpening from '../components/PackOpening.jsx'
import Banner from '../components/Banner.jsx'
import Avatar from '../components/Avatar.jsx'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/AuthProvider.jsx'
import { byId } from '../game/cards.js'
import { explain, fetchEventPity, fetchOwned, pullEventMomo } from '../lib/api.js'
import '../event.css'

// Tambahkan event baru di sini
const EVENTS = [{ id: 'momo', label: 'Momo Legendary' }]

export default function Event({ onBack }) {
  const { profile, setWallet } = useAuth()
  const [active, setActive] = useState('momo')
  const [pity, setPity] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [items, setItems] = useState([])
  const [rules, setRules] = useState(false)

  useEffect(() => {
    fetchEventPity().then(({ data, error }) => {
      if (error) setError('Event belum bisa dimuat.')
      else setPity(data?.pulls ?? 0)
    })
  }, [])

  const pull = async (count) => {
    if (busy) return
    setBusy(true)
    setError('')
    const { data, error } = await pullEventMomo(count)
    setBusy(false)
    if (error) return setError(explain(error))
    setWallet(data)
    setPity(data.pity)
    if (data.items?.length) setItems(data.items)
    const fresh = await fetchOwned()
    const qty = Object.fromEntries((fresh.data || []).map((r) => [r.card_id, r.qty]))
    // baru = jumlah yang dimiliki sama dengan jumlah yang barusan didapat
    const seen = new Set()
    setResult(data.cards.map((id) => {
      const isNew = !seen.has(id) && qty[id] === data.cards.filter((c) => c === id).length
      seen.add(id)
      return { id, fresh: isNew }
    }))
  }

  return (
    <div className="event">
      <div className="ev-bg" aria-hidden="true">
        <i className="wall l" /><i className="wall r" /><i className="floor" />
        <i className="burst" /><i className="ring" />
        <i className="splat a" /><i className="splat b" />
        <span className="word">MOMO</span>
        {['top', 'low'].map((p) => <div key={p} className={`tape ${p}`}><span>{'LEGENDARY /// RATE UP /// '.repeat(8)}</span></div>)}
        {[['astrid', 'p1'], ['lycros', 'p2'], ['dagon', 'p3'], ['robocop', 'p4']].map(([art, p]) => <i key={p} className={`poster ${p}`} style={{ backgroundImage: `url(/cards/${art}.jpg)` }} />)}
      </div>

      <header className="ev-top">
        <button className="ev-back" onClick={onBack}><Icon name="back" />Kembali</button>
        <nav aria-label="Daftar event">
          {EVENTS.map((e) => (
            <button key={e.id} className={e.id === active ? 'on' : ''} onClick={() => setActive(e.id)}>{e.label}</button>
          ))}
        </nav>
        <span className="ev-gem"><i className="gem" />{profile.gems.toLocaleString('id-ID')}</span>
      </header>

      <section className="ev-info">
        <h1>GACHA MOMO</h1>
        <p>Peluang Hoshino Momo 2% tiap tarikan, dan pasti didapat paling lambat di tarikan ke-40.</p>
        <Card card={{ uid: 'ev-momo', id: 'momo', bonus: 0 }} tabIndex={-1} />
      </section>

      <div className="ev-hero">
        <img src={byId.momo.popout} alt="Hoshino Momo" />
      </div>

      <aside className="ev-side">
        <p>LEGENDARY<b>MOMO</b></p>
        <button onClick={() => setRules(true)}>Aturan ◀</button>
      </aside>

      <footer className="ev-pull">
        <p role="status">{error || (pity === null ? 'Memuat…' : <>Pasti dapat <b>Momo</b> dalam {40 - pity} tarikan lagi ({pity}/40)</>)}</p>
        {[[1, 100], [10, 900]].map(([n, cost]) => (
          <button key={n} disabled={busy || pity === null || profile.gems < cost} onClick={() => pull(n)}>
            <b>Tarik {n}x</b><span><i className="gem" />{cost}</span>
          </button>
        ))}
      </footer>

      {result && <PackOpening cards={result} onClose={() => setResult(null)} />}

      {!result && items.length > 0 && (
        <div className="ev-modal">
          <div role="dialog" aria-modal="true">
            <h2>Item spesial didapat!</h2>
            {items.includes('momo') && <Banner id="momo" />}
            <p>
              {items.includes('momo-avatar') && <Avatar avatar="momo" size={110} />}{' '}
              {items.includes('momo-border') && <Avatar border="momo" avatar="nero" size={110} />}
            </p>
            <p>Pasang lewat halaman Profil.</p>
            <button autoFocus onClick={() => setItems([])}>Tutup</button>
          </div>
        </div>
      )}

      {rules && (
        <div className="ev-modal" onClick={() => { setRules(false) }}>
          <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>Aturan</h2>
            <p>Tiap tarikan berpeluang 2% mendapat Momo, di luar peluang dari kumpulan kartu biasa. Hitungan 40 tarikan kembali ke nol setelah Momo didapat. Tarikan ke-10 pada paket 10x minimal Rare. Peluang per tarikan: banner Momo Bubble 3%, foto Momo Live 2%, border Momo Royale 2%. Ketiganya pasti didapat saat Momo keluar dari event ini.</p>
            <button autoFocus onClick={() => { setRules(false) }}>Tutup</button>
          </div>
        </div>
      )}
    </div>
  )
}
