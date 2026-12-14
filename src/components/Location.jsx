import Card from './Card.jsx'
import ShaderCanvas from './ShaderCanvas.jsx'
import { WHIRLPOOL } from './water.js'
import { sidePower, MAX_PER_SIDE } from '../game/reducer.js'

export default function Location({ location, index, hidden, hover, whirl, onClick }) {
  const mine = sidePower(location, 0)
  const theirs = sidePower(location, 1)

  // Kartu bot selalu sudah dibuka saat tampil, karena bot jalan di akhir giliran
  const side = (p) => (
    <div className={`side side-${p}`}>
      {location.cards[p].map((c) => <Card key={c.uid} card={c} />)}
      {Array.from({ length: MAX_PER_SIDE - location.cards[p].length }, (_, i) => <span key={i} className="slot" />)}
      {location.pool?.[p] && (
        <span className="pool" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--x': `${(i * 23 + 5) % 94}%`, '--s': `${7 + (i % 4) * 4}px`, '--t': `${-i * 0.37}s` }} />)}
        </span>
      )}
    </div>
  )
  const score = (p, value, lead) => <b data-score={`${index}-${p}`} className={`score p${p} ${lead ? 'lead' : ''}`}>{value}</b>

  return (
    <div className={`location loc-${index} ${hidden ? '' : 'target'} ${hover ? 'hover' : ''}`} data-loc={index} onClick={onClick}>
      {side(1)}
      <div className="label">
        {score(1, theirs, theirs > mine)}
        <span className="place">{location.name}</span>
        {score(0, mine, mine > theirs)}
      </div>
      {side(0)}
      {whirl && (
        <span className="whirl-clip" aria-hidden="true">
          <ShaderCanvas key={whirl.uid} frag={WHIRLPOOL} className="whirl" scale={0.6} />
        </span>
      )}
    </div>
  )
}
