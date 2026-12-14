import { memo } from 'react'
import { byId } from '../game/cards.js'
import { powerOf } from '../game/reducer.js'

const SPARKS = Array.from({ length: 18 }, (_, i) => i)

// Percikan pedang + gelombang sorakan
function SlashFx() {
  return (
    <span className="fx" aria-hidden="true">
      <i className="slash" />
      <i className="wave" />
      <i className="wave late" />
      {SPARKS.map((i) => (
        <i key={i} className="spark" style={{ '--a': `${i * 20}deg`, '--d': `${30 + (i % 4) * 14}px`, '--t': `${(i % 5) * 0.04}s` }} />
      ))}
    </span>
  )
}

// Rentetan peluru dari dua laras. x,y = posisi moncong senjata di gambar
function GunFx() {
  return (
    <span className="fx" aria-hidden="true">
      {[[56, 23, -14], [13, 42, -20]].map(([x, y, angle]) => (
        <span key={x} className="muzzle" style={{ left: `${x}%`, top: `${y}%`, rotate: `${angle}deg` }}>
          <i className="flash" />
          {[0, 1, 2, 3].map((i) => <i key={i} className="bullet" style={{ animationDelay: `${i * 0.11}s` }} />)}
        </span>
      ))}
    </span>
  )
}

function Card({ card, selected, locked, lifted, className = '', ...props }) {
  const data = byId[card.id]
  return (
    <button className={`card ${data.fx ? `premium ${data.fx}` : ''} ${card.evolved ? 'evolved' : ''} ${card.wet ? 'wet' : ''} ${card.clone ? 'bubbled' : ''} ${selected ? 'selected' : ''} ${locked ? 'locked' : ''} ${lifted ? 'lifted' : ''} ${className}`} data-uid={card.uid} {...props}>
      <span className="face">
      <span className="art">{data.image && <img src={data.image} alt="" />}</span>
      {data.fx === 'slash' && <SlashFx />}
      {data.fx === 'gun' && <GunFx />}
      {data.fx === 'owl' && (
        <span className="feathers" aria-hidden="true">
          {[8, 24, 43, 61, 77, 90].map((x, i) => <i key={x} style={{ left: `${x}%`, '--t': `${-i * 0.6}s` }} />)}
        </span>
      )}
      {data.popout && (
        <span className="pop" style={{ '--img': `url(${data.popout})` }}>
          <img src={data.popout} alt="" draggable="false" />
          <i className="holo" />
          {data.fx === 'comic' && <><img className="glitch a" src={data.popout} alt="" draggable="false" /><img className="glitch b" src={data.popout} alt="" draggable="false" /></>}
        </span>
      )}
      {data.kana && <span className="kana" data-text={data.kana}>{data.kana}</span>}
      {card.clone && (
        <span className="bubbles" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--x': `${(i * 29 + 4) % 82}%`, '--s': `${16 + (i % 3) * 9}%`, '--t': `${-i * 0.45}s` }} />)}
        </span>
      )}
      <span className="cost"><b>{data.cost}</b></span>
      <span className="power"><b key={powerOf(card)}>{powerOf(card)}</b></span>
      {data.fx ? (
        <span className="title">
          {data.name.split(' ').map((word) => <span key={word} data-text={word}>{word}</span>)}
        </span>
      ) : <span className="name">{data.name}</span>}
      </span>
    </button>
  )
}

export default memo(Card)
