const RING = 'ꦲꦤꦺꦴꦩꦤ꧀ ꧁ ꦲꦤꦺꦴꦩꦤ꧀ ꧁ ꦲꦤꦺꦴꦩꦤ꧀ ꧁ ꦲꦤꦺꦴꦩꦤ꧀ ꧁ ꦲꦤꦺꦴꦩꦤ꧀ ꧁ ꦲꦤꦺꦴꦩꦤ꧀ ꧁ '
const VB = '-130 -130 260 260'
const GOLD = (
  <defs>
    <linearGradient id="dewaG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff2a8" /><stop offset=".5" stopColor="#ffb21f" /><stop offset="1" stopColor="#ff5a1f" /></linearGradient>
    <path id="dewaP" d="M0 -100 A100 100 0 1 1 -.01 -100" />
  </defs>
)

// Saat Anoman diseret: lingkaran dewa beraksara Jawa di belakang dan awan di bawah kartu.
// Ringan: tiap lapisan yang berputar adalah SVG sendiri (diputar GPU), bagian dalamnya tidak dianimasikan.
export default function AnomanAura() {
  return (
    <>
      <span className="dewa" aria-hidden="true">
        <i className="dewa-glow" />
        <svg viewBox={VB}>
          {GOLD}
          {Array.from({ length: 24 }, (_, i) => <path key={i} d="M0 -122 L5 -108 L-5 -108Z" fill="#ffd86a" transform={`rotate(${i * 15})`} />)}
          <circle r="124" fill="none" stroke="url(#dewaG)" strokeWidth="3" />
          <circle r="112" fill="#3a0a05aa" stroke="#ffd86a" strokeWidth="1.5" />
          <circle r="84" fill="none" stroke="url(#dewaG)" strokeWidth="2" />
        </svg>
        <svg viewBox={VB} className="d-text"><text className="dewa-text" fill="url(#dewaG)"><textPath href="#dewaP" textLength="620" lengthAdjust="spacing">{RING}</textPath></text></svg>
        <svg viewBox={VB} className="d-geo">
          <circle r="76" fill="none" stroke="#ffd86a" strokeWidth="2" strokeDasharray="4 6" />
          <polygon points="0,-70 60,35 -60,35" fill="none" stroke="#ff7a1f" strokeWidth="2" />
          <polygon points="0,70 60,-35 -60,-35" fill="none" stroke="#ffd86a" strokeWidth="2" />
        </svg>
      </span>
      <span className="awan back" aria-hidden="true"><i className="cl a" /><i className="cl b" /><i className="cl c" /></span>
      <span className="awan front" aria-hidden="true"><i className="cl d" /><i className="cl e" /></span>
    </>
  )
}
