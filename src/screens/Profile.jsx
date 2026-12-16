import { useEffect, useState } from 'react'
import Banner, { BANNERS } from '../components/Banner.jsx'
import HoloShowcase from '../components/HoloShowcase.jsx'
import Avatar, { AVATARS, BORDERS } from '../components/Avatar.jsx'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import RankBadge from '../components/RankBadge.jsx'
import { useAuth } from '../auth/AuthProvider.jsx'
import { explain, fetchCatalog, fetchBanners, fetchMatchCount, fetchOwned, fetchProfileCard, setBanner, setFavorites, setLook } from '../lib/api.js'
import '../profile.css'

// nama event untuk pesan "terkunci"; onEvent(id) membuka layar event itu
const EVENT_NAME = { momo: 'Momo', anoman: 'Anoman' }

export default function Profile({ onBack, onEvent }) {
  const { profile } = useAuth()
  const [me, setMe] = useState(null)
  const [owned, setOwned] = useState([])
  const [stats, setStats] = useState(null)
  const [preview, setPreview] = useState(null)
  const [tab, setTab] = useState('profil')
  const [mine, setMine] = useState([])
  const [look, setLookPreview] = useState({}) // pratinjau foto/border
  const [draft, setDraft] = useState(null) // pilihan kartu yang sedang diedit
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchProfileCard(), fetchBanners(), fetchMatchCount(), fetchMatchCount('win'), fetchOwned(), fetchCatalog()]).then(
      ([p, b, total, win, cards, catalog]) => {
        if (p.error || b.error) return setError('Profil gagal dimuat. Coba buka lagi.')
        setMe(p.data)
        setOwned(b.data.map((r) => r.banner_id))
        const ids = (cards.data || []).filter((r) => r.qty > 0).map((r) => r.card_id)
        const legend = (catalog.data || []).filter((c) => c.rarity === 'legendary' && ids.includes(c.id)).length
        setMine(ids)
        setStats({ total: total.count ?? 0, win: win.count ?? 0, cards: ids.length, legend })
      })
  }, [])

  const shown = preview || me?.banner || 'default'
  const has = (b) => !b.event || owned.includes(b.id)
  const picked = BANNERS.find((b) => b.id === shown)

  const use = async () => {
    setBusy(true)
    setError('')
    const { error } = await setBanner(shown)
    setBusy(false)
    if (error) return setError(explain(error))
    setMe({ ...me, banner: shown })
  }

  const favs = me?.fav_cards || []
  const toggle = (id) => setDraft((d) => d.includes(id) ? d.filter((x) => x !== id) : d.length < 6 ? [...d, id] : d)
  const saveFavs = async () => {
    setBusy(true)
    setError('')
    const { error } = await setFavorites(draft)
    setBusy(false)
    if (error) return setError(explain(error))
    setMe({ ...me, fav_cards: draft })
    setDraft(null)
  }
  const go = (t) => { setTab(t); setPreview(null); setLookPreview({}); setDraft(null); setError('') }
  const slots = draft || favs
  const face = look.avatar || me?.avatar
  const frame = look.border || me?.border
  const useLook = async (kind, id) => {
    setBusy(true)
    setError('')
    const { error } = await setLook(kind, id)
    setBusy(false)
    if (error) return setError(explain(error))
    setMe({ ...me, [kind]: id })
  }
  const picker = (kind, list, title) => {
    const id = kind === 'avatar' ? face : frame
    const item = list.find((x) => x.id === id)
    const isOwned = (x) => !x.event || owned.includes(`${x.event}-${kind}`)
    const unlocked = item && isOwned(item)
    return (
      <section>
        <h3>{title}</h3>
        <div className="pf-looks">
          {list.map((x) => (
            <button key={x.id} className={x.id === id ? 'on' : ''} onClick={() => setLookPreview({ ...look, [kind]: x.id })}>
              <Avatar avatar={kind === 'avatar' ? x.id : face} border={kind === 'border' ? x.id : frame} size={88} />
              {x.name}{!isOwned(x) && ' 🔒'}
            </button>
          ))}
        </div>
        {unlocked
          ? <button className="pf-btn" disabled={busy || id === me[kind]} onClick={() => useLook(kind, id)}>{id === me[kind] ? 'Sedang dipakai' : 'Pakai'}</button>
          : <><p>Item spesial ini hanya bisa didapat dari gacha event {EVENT_NAME[item?.event]}.</p><button className="pf-btn" onClick={() => onEvent(item?.event)}>Ke Gacha {EVENT_NAME[item?.event]}</button></>}
      </section>
    )
  }

  const showcase = (
    <div className="pf-six">
      {Array.from({ length: 6 }, (_, i) => slots[i]
        ? <div key={slots[i]}><Card card={{ uid: `fav-${i}`, id: slots[i], bonus: 0 }} tabIndex={-1} /></div>
        : <span key={i}>+</span>)}
    </div>
  )

  return (
    <div className="pf">
      <header>
        <button onClick={onBack}><Icon name="back" />Kembali</button>
        <h1>Profil</h1>
      </header>
      <nav aria-label="Menu profil">
        {[['profil', 'Profil'], ['banner', 'Banner'], ['avatar', 'Foto'], ['border', 'Border'], ['koleksi', 'Koleksi']].map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => go(id)}>{label}</button>
        ))}
      </nav>
      <main>
        {tab !== 'koleksi' && (
          <Banner id={tab === 'banner' ? shown : me?.banner}>
            <div className="pf-user">
              {me && <Avatar avatar={face} border={frame} size="clamp(84px, 9vw, 140px)" />}
              <div>
                <h2>{profile.username}</h2>
                {me && <small>Bergabung {new Date(me.created_at).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</small>}
              </div>
            </div>
          </Banner>
        )}
        {error && <p role="alert">{error}</p>}

        {tab === 'profil' && me && stats && (
          <>
            <div className="pf-cols">
            <section className="pf-rank">
              <h3>Rank saat ini</h3>
              <RankBadge cubes={me.rank_cubes} variant="comic" />
            </section>
            <ul className="pf-medals">
              {[[stats.win, 'Kemenangan', '#ffb020'], [stats.total ? `${Math.round((stats.win / stats.total) * 100)}%` : '-', 'Win rate', '#ff4f6d'], [stats.total, 'Match ranked', '#8a5cff'],
                [stats.cards, 'Jenis kartu', '#21c7d9'], [stats.legend, 'Legendary', '#ffd92e'], [owned.length, 'Item spesial', '#ff4fd8']].map(([v, k, c]) => (
                <li key={k} style={{ '--c': c }}><b><span>{v}</span></b>{k}</li>
              ))}
            </ul>
            </div>
            <section className="pf-shelf">
              <h3>Kartu pajangan <button className="pf-link" onClick={() => go('koleksi')}>Atur ▶</button></h3>
              {showcase}
            </section>
          </>
        )}

        {tab === 'banner' && (
          <section>
            <h3>Pilih banner</h3>
            <div className="pf-list">
              {BANNERS.map((b) => (
                <button key={b.id} className={shown === b.id ? 'on' : ''} onClick={() => setPreview(b.id)}>
                  <span className={`bn bn-${b.id}`} />
                  {b.name}{!has(b) && ' 🔒'}
                </button>
              ))}
            </div>
            {me && (has(picked)
              ? <button className="pf-btn" disabled={busy || shown === me.banner} onClick={use}>{shown === me.banner ? 'Sedang dipakai' : 'Pakai banner'}</button>
              : <><p>Banner spesial ini hanya bisa didapat dari gacha event {EVENT_NAME[picked?.event]}.</p><button className="pf-btn" onClick={() => onEvent(picked?.event)}>Ke Gacha {EVENT_NAME[picked?.event]}</button></>)}
          </section>
        )}

        {tab === 'avatar' && me && picker('avatar', AVATARS, 'Pilih foto profil')}
        {tab === 'border' && me && picker('border', BORDERS, 'Pilih border')}

        {tab === 'koleksi' && me && (
          <section>
            <h3>Kartu pajangan ({slots.length}/6)</h3>
            {showcase}
            {!draft ? <button className="pf-btn" onClick={() => setDraft(favs.filter((id) => mine.includes(id)))}>Ubah kartu</button> : (
              <>
                <div className="pf-actions">
                  <button className="pf-btn" disabled={busy} onClick={saveFavs}>Simpan</button>
                  <button className="pf-btn alt" onClick={() => setDraft(null)}>Batal</button>
                </div>
                <p>Ketuk kartu untuk memasang atau melepas. Maksimal 6.</p>
                <div className="pf-pick">
                  {mine.map((id) => (
                    <button key={id} className={draft.includes(id) ? 'on' : ''} aria-pressed={draft.includes(id)} aria-label={id} onClick={() => toggle(id)}>
                      <Card card={{ uid: `pick-${id}`, id, bonus: 0 }} tabIndex={-1} />
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </main>
      <aside>
        {(() => {
          const b = tab === 'banner' ? shown : me?.banner
          if (b === 'momo') return <img src="/cards/momo-pop.webp" alt="Hoshino Momo" />
          if (b === 'anoman') return <img className="anoman" src="/cards/anoman-pop.webp" alt="Anoman" />
          return <HoloShowcase />
        })()}
      </aside>
    </div>
  )
}
