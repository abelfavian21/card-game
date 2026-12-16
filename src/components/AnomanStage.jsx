import { useId } from 'react'

const AKSARA = 'ꦲꦤꦺꦴꦩꦤ꧀'
const RING = `${AKSARA} ꧁ `.repeat(6)
const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 29 + 7) % 98,
  s: 4 + ((i * 7) % 9),
  d: -((i * 0.83) % 9),
  t: 5 + (i % 5),
  w: ((i % 2) * 2 - 1) * (12 + ((i * 5) % 28)),
}))

// Siluet candi bertingkat (mirip Prambanan): tiap menara = tumpukan tingkat yang makin menyempit
function spire(cx, w, h, base = 200, tiers = 6) {
  const step = (h * 0.8) / tiers
  const right = []
  const left = []
  for (let k = 0; k < tiers; k++) {
    const hw = (w / 2) * (1 - k * 0.13)
    const y = base - k * step
    right.push(`${cx + hw},${y} ${cx + hw},${y - step * 0.86}`)
    left.unshift(`${cx - hw},${y - step * 0.86} ${cx - hw},${y}`)
  }
  return `M${cx - w / 2},${base} L${right.join(' L')} L${cx},${base - h} L${left.join(' L')} Z`
}
const CANDI = [
  spire(600, 150, 200), spire(430, 110, 150), spire(770, 110, 150),
  spire(280, 84, 108), spire(920, 84, 108), spire(130, 64, 70), spire(1070, 64, 70),
].join(' ')

function Gunungan({ side }) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const outline = 'M100 6 C112 52 196 96 196 204 L196 410 L4 410 L4 204 C4 96 88 52 100 6Z'
  return (
    <svg className={`gun ${side}`} viewBox="0 0 200 416" aria-hidden="true">
      <defs>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a3140c" /><stop offset="1" stopColor="#2a0504" /></linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff2a8" /><stop offset=".5" stopColor="#e9a11f" /><stop offset="1" stopColor="#ffe27a" /></linearGradient>
        <pattern id={`k${id}`} width="22" height="22" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#ffd86a" strokeWidth="1" opacity=".45">
            <ellipse cx="11" cy="5.5" rx="2.8" ry="5.5" /><ellipse cx="11" cy="16.5" rx="2.8" ry="5.5" />
            <ellipse cx="5.5" cy="11" rx="5.5" ry="2.8" /><ellipse cx="16.5" cy="11" rx="5.5" ry="2.8" />
          </g>
        </pattern>
        <clipPath id={`c${id}`}><path d={outline} /></clipPath>
      </defs>
      <path d={outline} fill={`url(#f${id})`} />
      <rect width="200" height="416" fill={`url(#k${id})`} clipPath={`url(#c${id})`} />
      {/* pohon kehidupan (kalpataru) */}
      <g stroke="#ffc933" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M100 250 V92" />
        <path d="M100 206 Q70 198 60 164" /><path d="M100 206 Q130 198 140 164" />
        <path d="M100 160 Q122 152 132 126" /><path d="M100 160 Q78 152 68 126" />
      </g>
      {[[60, 164], [140, 164], [132, 126], [68, 126]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="6" fill="#ff7a1f" stroke="#ffe27a" strokeWidth="1.5" />)}
      <circle cx="100" cy="74" r="13" fill="#ffd86a" stroke="#ff7a1f" strokeWidth="2.5" />
      {/* pintu */}
      <path d="M58 410 V300 Q58 258 100 258 Q142 258 142 300 V410Z" fill="#12030a" stroke={`url(#g${id})`} strokeWidth="3.5" />
      <path d="M72 410 V304 Q72 274 100 274 Q128 274 128 304 V410Z" fill="none" stroke="#ffb21f" strokeWidth="1.5" opacity=".7" />
      <path d={outline} fill="none" stroke={`url(#g${id})`} strokeWidth="4.5" />
      <path d="M4 410 H196" stroke={`url(#g${id})`} strokeWidth="6" />
    </svg>
  )
}

// Latar event Anoman: langit senja Alengka, matahari beraksara Jawa, gunungan, candi, bara api, lukisan
export default function AnomanStage() {
  return (
    <div className="ev-bg" aria-hidden="true">
      <i className="sun" /><i className="rays" />
      <svg className="aring" viewBox="-130 -130 260 260">
        <defs>
          <linearGradient id="aringG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff2a8" /><stop offset=".5" stopColor="#ffb21f" /><stop offset="1" stopColor="#ff5a1f" /></linearGradient>
          <path id="aringP" d="M0 -100 A100 100 0 1 1 -.01 -100" />
        </defs>
        {Array.from({ length: 24 }, (_, i) => <path key={i} d="M0 -124 L5 -110 L-5 -110Z" fill="#ffd86a" transform={`rotate(${i * 15})`} />)}
        <circle r="126" fill="none" stroke="url(#aringG)" strokeWidth="3" />
        <circle r="112" fill="#2a0504aa" stroke="#ffd86a" strokeWidth="1.5" />
        <circle r="86" fill="none" stroke="url(#aringG)" strokeWidth="2" strokeDasharray="3 5" />
        <text className="aring-text" fill="url(#aringG)"><textPath href="#aringP" textLength="620" lengthAdjust="spacing">{RING}</textPath></text>
      </svg>
      <span className="word">{AKSARA}</span>
      <Gunungan side="l" /><Gunungan side="r" />
      {['top', 'low'].map((p) => <div key={p} className={`tape ${p}`}><span>{'LEGENDARY ✦ RATE UP ✦ LEGENDA NUSANTARA ✦ '.repeat(6)}</span></div>)}
      {[['face', 'f1'], ['staff', 'f2'], ['belt', 'f3'], ['batik', 'f4']].map(([k, p]) => <i key={p} className={`frame ${k} ${p}`} />)}
      <i className="flames" />
      <svg className="candi" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
        <defs><linearGradient id="candiG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b0707" /><stop offset="1" stopColor="#050102" /></linearGradient></defs>
        <path d={CANDI} fill="url(#candiG)" />
        <path d="M0 200 H1200 V220 H0Z" fill="#050102" />
        <path d="M0 200 H1200" stroke="#ff7a1f" strokeWidth="2" opacity=".8" />
      </svg>
      <span className="embers">
        {EMBERS.map((e, i) => <i key={i} className="ember" style={{ left: `${e.x}%`, '--s': `${e.s}px`, '--w': `${e.w}px`, animationDelay: `${e.d}s`, animationDuration: `${e.t}s` }} />)}
      </span>
    </div>
  )
}
