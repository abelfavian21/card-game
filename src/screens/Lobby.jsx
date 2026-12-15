import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import HoloShowcase from '../components/HoloShowcase.jsx'
import RankBadge from '../components/RankBadge.jsx'
import Avatar from '../components/Avatar.jsx'
import { fetchProfileCard } from '../lib/api.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { setGfx, useGfx } from '../game/gfx.js'

// Gambar kartu yang dipajang di rak latar
const SHELF = [
  ['nero', 'dagon', 'owl', 'astrid', 'lycros', 'skulltron'],
  ['robocop', 'skulltron', 'nero', 'owl', 'dagon', 'astrid'],
  ['astrid', 'lycros', 'robocop', 'dagon', 'nero', 'owl'],
]

export default function Lobby({ onPlayCpu, onRanked, onRank, onShowCards, onShop, onEvent, onProfile, onDeck }) {
  const { profile, signOut } = useAuth()
  const [modal, setModal] = useState(null) // 'match' | 'settings' | 'soon'
  const [soon, setSoon] = useState('')
  const [me, setMe] = useState(null)
  const gfx = useGfx()
  const [sel, setSel] = useState(0)
  useEffect(() => { fetchProfileCard().then(({ data }) => data && setMe(data)) }, [])
  const comingSoon = (what) => { setSoon(what); setModal('soon') }

  const items = [
    { label: 'Bertarung', tag: 'GO', hint: 'Pilih lawan dan mulai bertarung.', run: () => setModal('match') },
    { label: 'Koleksi', hint: 'Lihat semua kartumu.', run: onShowCards },
    { label: 'Deck', hint: 'Susun deck andalanmu.', run: onDeck },
    { label: 'Toko', hint: 'Gacha dan beli kartu.', run: onShop },
    { label: 'Peringkat', hint: 'Cek tier dan posisimu.', run: onRank },
    { label: 'Event', tag: 'NEW', hint: 'Lihat event yang sedang berlangsung.', run: onEvent },
  ]

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setModal(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="lobby p5">
      <div className="p5-bg" aria-hidden="true">
        {SHELF.map((row, r) => (
          <div className="p5-shelf" key={r}>
            {row.map((art, i) => <i key={i} style={{ backgroundImage: `url(/cards/${art}.jpg)` }} />)}
          </div>
        ))}
      </div>

      <div className="p5-player">
        <button className="p5-avatar" onClick={onProfile} aria-label="Buka profil"><Avatar avatar={me?.avatar} border={me?.border} size="var(--av)" /></button>
        <div>
          <h1>{profile.username}</h1>
          {me && <RankBadge cubes={me.rank_cubes} variant="comic" />}
        </div>
      </div>

      <div className="p5-cash">
        <b>Dimiliki</b>
        <span><i className="coin" />{profile.coins.toLocaleString('id-ID')}</span>
        <span><i className="gem" />{profile.gems.toLocaleString('id-ID')}</span>
      </div>

      <nav className="p5-menu" aria-label="Menu utama">
        {items.map((it, i) => (
          <button key={it.label} className={i === sel ? 'on' : ''} onClick={it.run}
            onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)}>
            {it.tag && <em>{it.tag}</em>}
            <b>{it.label}</b>
          </button>
        ))}
      </nav>

      <div className="p5-holo">
        <HoloShowcase />
      </div>

      <footer className="p5-foot">
        <p>{items[sel].hint}</p>
        <button onClick={() => comingSoon('Pesan')}><Icon name="mail" size={18} />Pesan</button>
        <button onClick={() => setModal('settings')}><Icon name="gear" size={18} />Pengaturan</button>
      </footer>

      {modal && (
        <div className="modal" onClick={() => setModal(null)}>
          <div className="modal-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            {modal === 'match' ? (
              <>
                <h2>Pilih lawan</h2>
                <div className="modes">
                  <button className="mode cpu" autoFocus onClick={onPlayCpu}>
                    <Icon name="swords" size={44} /><b>VS CPU</b><small>Latihan lawan bot</small>
                  </button>
                  <button className="mode ranked" onClick={onRanked}>
                    <Icon name="event" size={44} /><b>Ranked</b><small>Naik tier, lawan bot</small>
                  </button>
                  <button className="mode pvp" disabled>
                    <Icon name="lock" size={44} /><b>VS Player</b><small>Coming soon</small>
                  </button>
                </div>
              </>
            ) : modal === 'settings' ? (
              <>
                <h2>Pengaturan</h2>
                <p>Masuk sebagai <b>{profile.username}</b></p>
                <div className="gfx-setting">
                  <span>Grafis</span>
                  <div className="seg" role="group" aria-label="Kualitas grafis">
                    <button className={gfx === 'normal' ? 'on' : ''} aria-pressed={gfx === 'normal'} onClick={() => setGfx('normal')}>Normal</button>
                    <button className={gfx === 'low' ? 'on' : ''} aria-pressed={gfx === 'low'} onClick={() => setGfx('low')}>Hemat</button>
                  </div>
                  <small>Hemat: semua efek tetap ada, hanya dibuat lebih ringan supaya tidak patah-patah di HP.</small>
                </div>
                <button className="close" onClick={signOut}>Keluar</button>
              </>
            ) : (
              <><h2>{soon}</h2><p>Coming soon</p></>
            )}
            <button className="close" onClick={() => setModal(null)}>Tutup</button>
          </div>
        </div>
      )}
    </div>
  )
}
