import { useId } from 'react'

const NAMA = '꧁ꦲꦤꦺꦴꦩꦤ꧀꧂' // aksara Jawa: "Hanoman"
const L = 1264 // panjang lintasan bingkai
const N = 6
const DUR = 18
const PATH = 'M28 14H272A14 14 0 0 1 286 28V372A14 14 0 0 1 272 386H28A14 14 0 0 1 14 372V28A14 14 0 0 1 28 14Z'
const SPARKS = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37 + 8) % 92, y: (i * 53 + 5) % 88, s: 5 + (i % 4) * 3, d: -(i * 0.37) }))

// Lapisan kartu Anoman: latar, sosok timbul (parallax), bingkai aksara Jawa berjalan, kilau
export default function WayangFx({ image, popout, still = false }) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  return (
    <>
      <span className="wy-art" aria-hidden="true"><img src={image} alt="" draggable="false" /></span>
      <span className="wy-pop" aria-hidden="true"><img src={popout} alt="" draggable="false" /></span>
      <span className="wy-sweep" aria-hidden="true" />
      <svg className="wy-frame" viewBox="0 0 300 400" aria-hidden="true">
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff2a8" /><stop offset=".45" stopColor="#ffc933" /><stop offset=".55" stopColor="#c9791a" /><stop offset="1" stopColor="#ffe27a" />
          </linearGradient>
          <path id={`p${id}`} d={PATH} />
        </defs>
        <path d={PATH} fill="none" stroke="#ffb21f" strokeWidth="17" opacity=".28" />
        <path d={PATH} fill="none" stroke="#5a0b08" strokeWidth="13" />
        <path d={PATH} fill="none" stroke={`url(#g${id})`} strokeWidth="9" />
        <path d={PATH} fill="none" stroke="#c4170f" strokeWidth="2" opacity=".9" />
        {still && <path d={PATH} className="wy-run" />}
        {Array.from({ length: N }, (_, i) => (
          <text key={i} className="wy-glyph" fill={`url(#g${id})`}>
            <textPath href={`#p${id}`} startOffset={still ? Math.round((i * L) / N + 40) : -150}>
              {NAMA}
              {!still && <animate attributeName="startOffset" from="-150" to={L} dur={`${DUR}s`} begin={`-${(i * DUR) / N}s`} repeatCount="indefinite" />}
            </textPath>
          </text>
        ))}
      </svg>
      <span className="wy-sparks" aria-hidden="true">
        {SPARKS.slice(0, still ? 6 : 14).map((p, i) => <i key={i} style={{ left: `${p.x}%`, top: `${p.y}%`, '--s': `${p.s}cqw`, animationDelay: `${p.d}s` }} />)}
      </span>
    </>
  )
}
