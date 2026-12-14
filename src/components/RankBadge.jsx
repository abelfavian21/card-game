import RankEmblem from './RankEmblem.jsx'
import { rankOf } from '../game/rank.js'

export default function RankBadge({ cubes }) {
  const r = rankOf(cubes)
  return (
    <span className="rank-badge" style={{ '--tier': r.color }}>
      <RankEmblem tier={r.index} size={44} />
      <span>{r.tier} {r.rank}
        <i className="rank-bar">{Array.from({ length: 7 }, (_, i) => <i key={i} className={i < r.progress ? 'on' : ''} />)}</i>
      </span>
    </span>
  )
}
