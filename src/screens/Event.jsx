import { useEffect, useState } from 'react'
import PackOpening from '../components/PackOpening.jsx'
import AnomanStage from '../components/AnomanStage.jsx'
import Banner from '../components/Banner.jsx'
import Avatar from '../components/Avatar.jsx'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/AuthProvider.jsx'
import { byId } from '../game/cards.js'
import { explain, fetchEventPity, fetchOwned, pullEvent } from '../lib/api.js'
import '../event.css'

// Tambahkan event baru di sini (dan fungsi SQL pull_event_<id>, lihat supabase/migrations)
const EVENTS = {
  momo: {
    id: 'momo', label: 'Momo Legendary', title: 'GACHA MOMO', name: 'Hoshino Momo', short: 'Momo', word: 'MOMO',
    blurb: 'Peluang Hoshino Momo 2% tiap tarikan, dan pasti didapat paling lambat di tarikan ke-40.',
    rules: 'Tiap tarikan berpeluang 2% mendapat Momo, di luar peluang dari kumpulan kartu biasa. Hitungan 40 tarikan kembali ke nol setelah Momo didapat. Tarikan ke-10 pada paket 10x minimal Rare. Peluang per tarikan: banner Momo Bubble 3%, foto Momo Live 2%, border Momo Royale 2%. Ketiganya pasti didapat saat Momo keluar dari event ini.',
    pack: {},
  },
  anoman: {
    id: 'anoman', label: 'Anoman Legendary', title: 'GACHA ANOMAN', name: 'Anoman', short: 'Anoman', word: 'ANOMAN',
    blurb: 'Buru Anoman, sang kera putih sakti dari legenda wayang Jawa. Peluang 2% tiap tarikan, dan pasti didapat paling lambat di tarikan ke-40.',
    rules: 'Tiap tarikan berpeluang 2% mendapat Anoman, di luar peluang dari kumpulan kartu biasa. Hitungan 40 tarikan kembali ke nol setelah Anoman didapat. Tarikan ke-10 pada paket 10x minimal Rare. Peluang per tarikan: banner Alengka Membara 3%, foto Anoman Dewa 2%, border Mahkota Kencana 2%. Ketiganya pasti didapat saat Anoman keluar dari event ini.',
    pack: { pop: 'anoman-pop', theme: 'pk-anoman', back: 'ꦲ' },
  },
}
const ORDER = ['momo', 'anoman']

export default function Event({ initial = 'momo', onBack }) {
  const { profile, setWallet } = useAuth()
  const [active, setActive] = useState(initial)
  const [pity, setPity] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null) // { event, cards }
  const [items, setItems] = useState(null) // { event, list }
  const [rules, setRules] = useState(false)
  const ev = EVENTS[active]
  const have = pity[active]

  useEffect(() => {
    ORDER.forEach((id) => {
      fetchEventPity(id).then(({ data, error }) => {
        if (error) setError('Event belum bisa dimuat.')
        else setPity((p) => ({ ...p, [id]: data?.pulls ?? 0 }))
      })
    })
  }, [])

  const pull = async (count) => {
    if (busy) return
    const id = active
    setBusy(true)
    setError('')
    const { data, error } = await pullEvent(id, count)
    setBusy(false)
    if (error) return setError(explain(error))
    setWallet(data)
    setPity((p) => ({ ...p, [id]: data.pity }))
    if (data.items?.length) setItems({ event: id, list: data.items })
    const fresh = await fetchOwned()
    const qty = Object.fromEntries((fresh.data || []).map((r) => [r.card_id, r.qty]))
    // baru = jumlah yang dimiliki sama dengan jumlah yang barusan didapat
    const seen = new Set()
    setResult({
      event: id,
      cards: data.cards.map((c) => {
        const isNew = !seen.has(c) && qty[c] === data.cards.filter((x) => x === c).length
        seen.add(c)
        return { id: c, fresh: isNew }
      }),
    })
  }

  const got = items && EVENTS[items.event]

  return (
    <div className={`event ev-${ev.id}`}>
      {ev.id === 'anoman' ? <AnomanStage /> : (
        <div className="ev-bg" aria-hidden="true">
          <i className="wall l" /><i className="wall r" /><i className="floor" />
          <i className="burst" /><i className="ring" />
          <i className="splat a" /><i className="splat b" />
          <span className="word">MOMO</span>
          {['top', 'low'].map((p) => <div key={p} className={`tape ${p}`}><span>{'LEGENDARY /// RATE UP /// '.repeat(8)}</span></div>)}
          {[['astrid', 'p1'], ['lycros', 'p2'], ['dagon', 'p3'], ['robocop', 'p4']].map(([art, p]) => <i key={p} className={`poster ${p}`} style={{ backgroundImage: `url(/cards/${art}.jpg)` }} />)}
        </div>
      )}

      <header className="ev-top">
        <button className="ev-back" onClick={onBack}><Icon name="back" />Kembali</button>
        <nav aria-label="Daftar event">
          {ORDER.map((id) => (
            <button key={id} className={id === active ? 'on' : ''} disabled={busy} onClick={() => { setActive(id); setError('') }}>{EVENTS[id].label}</button>
          ))}
        </nav>
        <span className="ev-gem"><i className="gem" />{profile.gems.toLocaleString('id-ID')}</span>
      </header>

      <section className="ev-info">
        <h1>{ev.title}</h1>
        <p>{ev.blurb}</p>
        <Card key={ev.id} card={{ uid: `ev-${ev.id}`, id: ev.id, bonus: 0 }} tabIndex={-1} />
      </section>

      <div className="ev-hero">
        <img key={ev.id} src={byId[ev.id].popout} alt={ev.name} />
      </div>

      <aside className="ev-side">
        <p>LEGENDARY<b>{ev.word}</b></p>
        <button onClick={() => setRules(true)}>Aturan ◀</button>
      </aside>

      <footer className="ev-pull">
        <p role="status">{error || (have === undefined ? 'Memuat…' : <>Pasti dapat <b>{ev.short}</b> dalam {40 - have} tarikan lagi ({have}/40)</>)}</p>
        {[[1, 100], [10, 900]].map(([n, cost]) => (
          <button key={n} disabled={busy || have === undefined || profile.gems < cost} onClick={() => pull(n)}>
            <b>Tarik {n}x</b><span><i className="gem" />{cost}</span>
          </button>
        ))}
      </footer>

      {result && <PackOpening cards={result.cards} {...EVENTS[result.event].pack} onClose={() => setResult(null)} />}

      {!result && got && (
        <div className={`ev-modal ev-${got.id}`}>
          <div role="dialog" aria-modal="true">
            <h2>Item spesial didapat!</h2>
            {items.list.includes(got.id) && <Banner id={got.id} />}
            <p>
              {items.list.includes(`${got.id}-avatar`) && <Avatar avatar={got.id} size={110} />}{' '}
              {items.list.includes(`${got.id}-border`) && <Avatar border={got.id} avatar="nero" size={110} />}
            </p>
            <p>Pasang lewat halaman Profil.</p>
            <button autoFocus onClick={() => setItems(null)}>Tutup</button>
          </div>
        </div>
      )}

      {rules && (
        <div className={`ev-modal ev-${ev.id}`} onClick={() => { setRules(false) }}>
          <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>Aturan</h2>
            <p>{ev.rules}</p>
            <button autoFocus onClick={() => { setRules(false) }}>Tutup</button>
          </div>
        </div>
      )}
    </div>
  )
}
