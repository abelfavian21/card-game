import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import HoloShowcase from '../components/HoloShowcase.jsx'
import RankBadge from '../components/RankBadge.jsx'
import { fetchRank } from '../lib/api.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { setGfx, useGfx } from '../game/gfx.js'

export default function Lobby({ onPlayCpu, onRanked, onRank, onShowCards, onShop, onDeck }) {
  const { profile, signOut } = useAuth()
  const [modal, setModal] = useState(null) // 'match' | 'settings' | 'soon'
  const [soon, setSoon] = useState('')
  const [cubes, setCubes] = useState(null)
  const gfx = useGfx()
  useEffect(() => { fetchRank().then(({ data }) => data && setCubes(data.rank_cubes)) }, [])
  const comingSoon = (what) => { setSoon(what); setModal('soon') }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setModal(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="lobby">
      <div className="scenery" aria-hidden="true">
        <div className="table" />
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className="floating" style={{ left: `${(i * 37 + 4) % 96}%`, top: `${(i * 53 + 6) % 70}%`, '--r': `${(i % 2 ? 1 : -1) * (8 + i * 3)}deg`, '--t': `${-i * 1.3}s` }} />
        ))}
      </div>

      <div className="profile">
        <img src="/cards/nero.jpg" alt="" />
        <div><b>{profile.username}</b>{cubes === null ? <small>…</small> : <RankBadge cubes={cubes} />}</div>
      </div>

      <div className="wallet">
        <span><i className="coin" />{profile.coins.toLocaleString('id-ID')}</span>
        <span><i className="gem" />{profile.gems.toLocaleString('id-ID')}</span>
        <button aria-label="Pesan" onClick={() => comingSoon('Pesan')}><Icon name="mail" size={20} /></button>
        <button aria-label="Pengaturan" onClick={() => setModal('settings')}><Icon name="gear" size={20} /></button>
      </div>

      <nav className="side-menu">
        <button onClick={() => comingSoon('Event')}><span className="round green"><Icon name="event" size={30} /></span><b>Event</b></button>
        <button onClick={onShop}><span className="round cyan"><Icon name="shop" size={30} /></span><b>Shop</b></button>
        <button onClick={onDeck}><span className="round green"><Icon name="swords" size={30} /></span><b>Deck</b></button>
        <button onClick={onRank}><span className="round cyan"><Icon name="event" size={30} /></span><b>Rank</b></button>
      </nav>

      <div className="hero">
        <HoloShowcase />
      </div>

      <div className="billboard">
        <button className="tile match" onClick={() => setModal('match')}>
          <img src="/cards/nero.jpg" alt="" />
          <b>Match</b><small>Mulai bertarung</small>
        </button>
        <button className="tile cards" onClick={onShowCards}>
          <img src="/cards/skulltron.jpg" alt="" />
          <b>Show card</b><small>Koleksi kartumu</small>
        </button>
        <button className="tile shop" onClick={onShop}>
          <img src="/cards/robocop.jpg" alt="" />
          <b>Shop</b><small>Gacha & beli kartu</small>
        </button>
      </div>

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
