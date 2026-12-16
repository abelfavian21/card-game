import Card from './Card.jsx'
import ShaderCanvas from './ShaderCanvas.jsx'
import { WHIRLPOOL } from './water.js'
import { byId } from '../game/cards.js'
import { sidePower, MAX_PER_SIDE } from '../game/reducer.js'

export default function Location({ location, index, hidden, hover, whirl, onClick }) {
  const mine = sidePower(location, 0)
  const theirs = sidePower(location, 1)
  // Anoman aktif di salah satu sisi: lokasi berubah jadi Alengka yang membara
  const burning = location.cards.flat().some((c) => c.evolved && byId[c.id].soloPower)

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
    <div className={`location loc-${index} ${hidden ? '' : 'target'} ${hover ? 'hover' : ''} ${burning ? 'alengka' : ''}`} data-loc={index} onClick={onClick}>
      {burning && (
        <span className="alengka-fx" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => <i key={i} className="flame" style={{ '--x': `${(i * 6.4) % 100}%`, '--w': `${12 + (i % 4) * 5}%`, '--h': `${40 + (i * 13) % 45}%`, '--t': `${0.5 + (i % 5) * 0.13}s`, animationDelay: `${-i * 0.17}s` }} />)}
          {Array.from({ length: 14 }, (_, i) => <b key={i} className="ember" style={{ left: `${(i * 29 + 6) % 96}%`, animationDelay: `${-i * 0.43}s`, animationDuration: `${2.4 + (i % 4) * 0.7}s` }} />)}
        </span>
      )}
      {side(1)}
      <div className="label">
        {score(1, theirs, theirs > mine)}
        <span className="place">{burning ? 'Alengka' : location.name}</span>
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
