import RankEmblem from './RankEmblem.jsx'
import { rankOf } from '../game/rank.js'

export default function RankBadge({ cubes, variant }) {
  const r = rankOf(cubes)
  if (variant === 'comic') {
    // Gaya komik: lambang + nama rank + 7 balok progres kubus
    return (
      <span className="rank-badge comic" style={{ '--tier': r.color }}>
        <RankEmblem tier={r.index} size={44} />
        <span className="rc-info">
          <span className="rc-top"><b>{r.tier} {r.rank}</b><em>{r.progress}/7</em></span>
          <span className="rc-bar" role="progressbar" aria-valuemin={0} aria-valuemax={7} aria-valuenow={r.progress}>
            {Array.from({ length: 7 }, (_, i) => <i key={i} className={i < r.progress ? 'on' : ''} />)}
          </span>
        </span>
      </span>
    )
  }
  return (
    <span className="rank-badge" style={{ '--tier': r.color }}>
      <RankEmblem tier={r.index} size={44} />
      <span>{r.tier} {r.rank}
        <i className="rank-bar">{Array.from({ length: 7 }, (_, i) => <i key={i} className={i < r.progress ? 'on' : ''} />)}</i>
      </span>
    </span>
  )
}
