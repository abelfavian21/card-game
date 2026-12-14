import { sidePower } from '../game/reducer.js'
import { isLow } from '../game/gfx.js'

export default function ResultPopup({ result, state, onAgain }) {
  const [title, kind] = result === 0 ? ['YOU WIN', 'win'] : result === 1 ? ['YOU LOSE', 'lose'] : ['DRAW', 'draw']
  return (
    <div className={`result ${kind}`} role="dialog" aria-modal="true" aria-label={title}>
      {kind === 'win' && Array.from({ length: isLow() ? 20 : 40 }, (_, i) => (
        <i key={i} className="confetti" style={{ left: `${(i * 37) % 100}%`, '--h': i * 47, '--t': `${(i % 10) * 0.22}s` }} />
      ))}
      <div className="panel">
        <h2>{title}</h2>
        <ul>
          {state.locations.map((l) => (
            <li key={l.name}><span>{l.name}</span><b>{sidePower(l, 0)} - {sidePower(l, 1)}</b></li>
          ))}
        </ul>
        <button className="again" autoFocus onClick={onAgain}>Main lagi</button>
      </div>
    </div>
  )
}
