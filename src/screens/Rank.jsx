import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import RankEmblem from '../components/RankEmblem.jsx'
import { TIERS, rankOf } from '../game/rank.js'
import { explain, fetchLastRanked, fetchPercentile, fetchRank } from '../lib/api.js'

// Tampilan saja, dipisah dari pengambilan data
export function RankStage({ cubes, percentile, delta, onBack, onPlay }) {
  const me = rankOf(cubes)
  const [view, setView] = useState(me.index)
  const [name, color] = TIERS[view]
  const mine = view === me.index
  const top = me.rank === 100
  const status = mine ? `Rank ${me.rank}` : view < me.index ? 'Sudah dilewati' : `${view * 70 - cubes} kubus lagi`

  const side = (i, where) => (i < 0 || i >= TIERS.length ? <span className={`rs-side ${where}`} /> : (
    <button className={`rs-side ${where}`} style={{ '--tier': TIERS[i][1] }} onClick={() => setView(i)} aria-label={`Lihat tier ${TIERS[i][0]}`}>
      <span className="rs-hex"><RankEmblem tier={i} size={96} locked={i > me.index} /></span>
      <small>{TIERS[i][0]}</small>
    </button>
  ))

  return (
    <div className="rs" style={{ '--tier': color }}>
      <div className="rs-bg" aria-hidden="true">
        <i className="rs-light left" /><i className="rs-light right" />
        <i className="rs-band" />
        {Array.from({ length: 16 }, (_, i) => <i key={i} className="rs-dust" style={{ left: `${(i * 41 + 7) % 100}%`, top: `${(i * 29 + 12) % 75}%`, '--t': `${-i * 0.6}s` }} />)}
      </div>

      <div className="rs-top">
        <button className="icon-btn" aria-label="Kembali ke lobby" onClick={onBack}><Icon name="back" /></button>
        <h1>Ranked</h1>
      </div>

      <section className="rs-stage">
        {side(view - 1, 'prev')}
        <div className="rs-center" key={view}>
          <span className="rs-triangle up" /><span className="rs-triangle down" />
          <span className="rs-halo" /><span className="rs-frame" />
          <RankEmblem tier={view} size={210} locked={view > me.index} />
          <span className="rs-tag">{view * 70}+ kubus</span>
        </div>
        {side(view + 1, 'next')}
      </section>

      <div className="rs-plate"><h2>{name}</h2></div>
      <p className="rs-line">
        {mine && percentile !== null
          ? <>Kamu lebih baik dari <b>{percentile}%</b> pemain lainnya di mode Ranked.</>
          : <>Rank {view * 10 + 1}–{view * 10 + 10} · {status}</>}
      </p>

      <nav className="rs-dots" aria-label="Semua tier">
        {TIERS.map(([n, c], i) => (
          <button key={n} style={{ '--tier': c }} className={`${i === view ? 'on' : ''} ${i <= me.index ? 'got' : ''}`} aria-label={n} title={n} onClick={() => setView(i)} />
        ))}
      </nav>

      <footer className="rs-bottom">
        <div className="rs-xp" style={{ '--tier': me.color }}>
          <div>
            <b>KUBUS RANKED {delta === null ? '' : delta > 0 ? `+${delta}` : delta}</b>
            <span><em>{top ? 'MAKS' : 'NAIK RANK'}</em>{cubes}{top ? '' : ` / ${me.rank * 7}`}</span>
          </div>
          <i><i style={{ width: `${(me.progress / 7) * 100}%` }} /></i>
        </div>
        <button className="rs-play" onClick={onPlay}>TAP UNTUK BERTARUNG</button>
      </footer>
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
