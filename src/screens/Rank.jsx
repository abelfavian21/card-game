import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import RankEmblem from '../components/RankEmblem.jsx'
import { TIERS, rankOf } from '../game/rank.js'
import '../rank-arcade.css'
import { explain, fetchLastRanked, fetchPercentile, fetchRank } from '../lib/api.js'

// Hitung naik dari 0 supaya angkanya terasa "masuk"
function useCount(to, ms = 900) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setV(to)
    let raf
    const t0 = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms)
      setV(Math.round(to * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return v
}

const STARS = Array.from({ length: 14 }, (_, i) => ({ l: (i * 53 + 11) % 96, t: (i * 31 + 7) % 80, s: 14 + ((i * 7) % 22), d: -i * 0.5 }))

// Tampilan saja, dipisah dari pengambilan data
export function RankStage({ cubes, percentile, delta, onBack, onPlay }) {
  const me = rankOf(cubes)
  const [view, setView] = useState(me.index)
  const [name, color] = TIERS[view]
  const mine = view === me.index
  const top = me.rank === 100
  const shown = useCount(cubes)
  const swipe = useRef(null)
  const status = mine ? `RANK ${me.rank}` : view < me.index ? 'SUDAH DILEWATI' : `${view * 70 - cubes} KUBUS LAGI`
  const go = (d) => setView((v) => Math.max(0, Math.min(TIERS.length - 1, v + d)))

  useEffect(() => {
    const key = (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const side = (i, where) => (i < 0 || i >= TIERS.length ? <span className={`ra-side ${where}`} /> : (
    <button className={`ra-side ${where}`} style={{ '--tier': TIERS[i][1] }} onClick={() => setView(i)} aria-label={`Lihat tier ${TIERS[i][0]}`}>
      <RankEmblem tier={i} size={110} locked={i > me.index} />
      <small>{TIERS[i][0]}</small>
    </button>
  ))

  return (
    <div className="ra" style={{ '--tier': color }}>
      <div className="ra-bg" aria-hidden="true">
        <i className="ra-glow" /><i className="ra-hexes" />
        <i className="ra-beam b1" /><i className="ra-beam b2" /><i className="ra-beam b3" />
        <span className="ra-mark" key={`m${view}`}>{name}</span>
        {STARS.map((x, i) => <b key={i} className="ra-spark" style={{ left: `${x.l}%`, bottom: `${x.t}%`, '--z': `${3 + (i % 3)}px`, animationDelay: `${x.d * 2}s`, animationDuration: `${7 + (i % 5)}s` }} />)}
      </div>

      <div className="ra-top">
        <button onClick={onBack} aria-label="Kembali ke lobby"><Icon name="back" />Kembali</button>
        <h1>Ranked</h1>
      </div>

      <div className="ra-stage"
        onPointerDown={(e) => { swipe.current = e.clientX }}
        onPointerUp={(e) => { if (swipe.current !== null && Math.abs(e.clientX - swipe.current) > 50) go(e.clientX < swipe.current ? 1 : -1); swipe.current = null }}>
        {side(view - 1, 'prev')}
        <div className="ra-center" key={view}>
          <i className="ra-ring" /><i className="ra-ring r2" />
          <span className="ra-emb"><RankEmblem tier={view} size={300} locked={view > me.index} /></span>
        </div>
        {side(view + 1, 'next')}
      </div>

      <div className="ra-info" key={`n${view}`}>
        <p className="ra-sub">{mine ? 'RANK KAMU SAAT INI' : view < me.index ? 'SUDAH DILEWATI' : 'BELUM TERBUKA'}</p>
        <h2>{name}</h2>
        <p className="ra-status">{mine ? `RANK ${me.rank}` : view < me.index ? `${view * 70}+ KUBUS` : `${view * 70 - cubes} KUBUS LAGI`}</p>
        <ol className="ra-pips" aria-label={`Rank dalam tier ${name}`}>
          {Array.from({ length: 10 }, (_, i) => {
            const rank = view * 10 + i + 1
            return <li key={i} title={`Rank ${rank}`} className={rank < me.rank ? 'done' : rank === me.rank ? 'now' : ''} />
          })}
        </ol>
        {mine && percentile !== null && <p className="ra-top-pct">Lebih baik dari <b>{percentile}%</b> pemain Ranked</p>}
      </div>

      <nav className="ra-ladder" aria-label="Semua tier">
        {TIERS.map(([n, c], i) => (
          <button key={n} style={{ '--tier': c }} className={`${i === view ? 'on' : ''} ${i <= me.index ? 'got' : ''}`} onClick={() => setView(i)} aria-label={n} title={n}>
            <RankEmblem tier={i} size={44} locked={i > me.index} />
          </button>
        ))}
      </nav>

      <div className="ra-bottom">
        <div className="ra-xp" style={{ '--tier': me.color }}>
          <div className="ra-xp-top">
            <span>KUBUS RANKED</span>
            <strong>{shown}</strong>
            <small>{top ? 'MAKS' : `/ ${me.rank * 7} UNTUK NAIK`}</small>
            {delta !== null && delta !== 0 && <em className={delta > 0 ? 'up' : 'down'}>{delta > 0 ? `+${delta}` : delta}</em>}
          </div>
          <div className="ra-bar"><i style={{ '--w': `${(me.progress / 7) * 100}%` }} /></div>
        </div>
        <button className="ra-play" onClick={onPlay}>BERTARUNG</button>
      </div>
    </div>
  )
}

export default function Rank({ onBack, onPlay }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([fetchRank(), fetchPercentile(), fetchLastRanked()]).then(([r, p, l]) => {
      if (!alive) return
      if (r.error) return setError(explain(r.error))
      // Persentase dan hasil terakhir hanya pelengkap; halaman tetap tampil tanpanya
      setData({ cubes: r.data.rank_cubes, percentile: p.data ?? null, delta: l.data?.[0]?.delta ?? null })
    })
    return () => { alive = false }
  }, [])

  if (data) return <RankStage {...data} onBack={onBack} onPlay={onPlay} />
  return (
    <div className="auth">
      <div className="auth-box">
        <h1>{error ? 'Ups' : 'Memuat…'}</h1>
        {error && <p className="auth-msg error">{error}</p>}
        <button className="close" onClick={onBack}>Kembali</button>
      </div>
    </div>
  )
}
