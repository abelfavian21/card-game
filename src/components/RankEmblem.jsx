import { useId } from 'react'

// [terang, warna utama, gelap, permata] per tier
const PALETTE = [
  ['#ffd9b8', '#c9783f', '#5a2a10', '#ff9a4d'], ['#ffffff', '#aebccd', '#46566b', '#8fd0ff'],
  ['#fff6b8', '#f0b521', '#7a4a00', '#ff4d4d'], ['#eafffb', '#4fd1bd', '#0d5a55', '#c8fff6'],
  ['#e0f0ff', '#4f97ff', '#0d2a73', '#9fe6ff'], ['#f3e0ff', '#a45cf0', '#35106b', '#ff8ae8'],
  ['#ffe3c2', '#ff6a2b', '#701400', '#ffe14d'], ['#ffe0f6', '#e83fb8', '#43085f', '#6af7ff'],
  ['#fff0c0', '#e01f2d', '#4d0008', '#ffd54a'], ['#ffffff', '#ffe9a3', '#8a6a12', '#bff4ff'],
]
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))

// Makin tinggi tier: sayap, mahkota, sinar, dan bintang bertambah
export default function RankEmblem({ tier, size = 40, locked }) {
  const id = useId().replace(/:/g, '')
  const [light, main, dark, gem] = PALETTE[tier]
  const metal = `url(#${id}m)`
  const edge = { stroke: dark, strokeWidth: 2, strokeLinejoin: 'round' }
  const feathers = tier >= 2 ? Math.min(5, 1 + Math.ceil(tier / 2)) : 0
  const wing = many(feathers, (i) => (
    <path key={i} fill={metal} {...edge} d={`M46 ${46 + i * 10} C30 ${40 + i * 10} 16 ${28 + i * 11} ${4 + i * 5} ${14 + i * 13} C${8 + i * 5} ${36 + i * 12} ${24 + i * 2} ${56 + i * 9} 48 ${60 + i * 9} Z`} />
  ))
  return (
    <svg className={`emblem ${locked ? 'locked' : ''} ${tier >= 5 ? 'glow' : ''}`} width={size} height={size} viewBox="0 0 140 140" style={{ '--tier': main }} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} /><stop offset=".35" stopColor={main} /><stop offset=".55" stopColor={light} /><stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`${id}g`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor={gem} /><stop offset="1" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d="M70 24 L106 40 L101 92 L70 126 L39 92 L34 40 Z" />
          {tier >= 3 && <path d={tier >= 7 ? 'M42 34 L36 6 L53 20 L59 2 L70 17 L81 2 L87 20 L104 6 L98 34 Z' : 'M48 32 L46 11 L60 22 L70 6 L80 22 L94 11 L92 32 Z'} />}
        </clipPath>
      </defs>
      {tier >= 6 && <g className="rays" fill={main} opacity=".55">{many(16, (i) => <path key={i} d="M70 0 L74 70 L66 70 Z" transform={`rotate(${i * 22.5} 70 70)`} />)}</g>}
      <g className="wing-l">{wing}</g>
      <g transform="matrix(-1 0 0 1 140 0)"><g className="wing-l">{wing}</g></g>
      <path fill={metal} {...edge} strokeWidth="3" d="M70 24 L106 40 L101 92 L70 126 L39 92 L34 40 Z" />
      <path fill={dark} stroke={light} strokeWidth="1.5" d="M70 35 L96 47 L92 87 L70 112 L48 87 L44 47 Z" />
      <path fill={`url(#${id}g)`} stroke={light} strokeWidth="2" d="M70 48 L89 70 L70 100 L51 70 Z" />
      <path fill="#fff" opacity=".55" d="M70 48 L70 70 L51 70 Z" />
      {tier >= 3 && <path fill={metal} {...edge} d={tier >= 7 ? 'M42 34 L36 6 L53 20 L59 2 L70 17 L81 2 L87 20 L104 6 L98 34 Z' : 'M48 32 L46 11 L60 22 L70 6 L80 22 L94 11 L92 32 Z'} />}
      {tier >= 4 && <circle cx="70" cy="26" r="5" fill={`url(#${id}g)`} />}
      {many(tier >= 8 ? 5 : tier >= 1 ? Math.min(3, tier) : 0, (i) => {
        const n = tier >= 8 ? 5 : Math.min(3, tier)
        return <path key={i} fill={light} {...edge} strokeWidth="1" d="M0 -7 L2 -2 L7 -2 L3 1 L5 7 L0 3 L-5 7 L-3 1 L-7 -2 L-2 -2 Z" transform={`translate(${70 + (i - (n - 1) / 2) * 16} ${130 - Math.abs(i - (n - 1) / 2) * 4})`} />
      })}
      {!locked && (
        <>
          <g clipPath={`url(#${id}c)`}>
            <g transform="rotate(20 70 70)"><rect className="sweep" x="-40" y="-20" width="34" height="180" fill={`url(#${id}s)`} /></g>
          </g>
          {many(Math.min(7, 2 + Math.floor(tier / 2)), (i) => {
            const [x, y] = [[52, 46], [101, 34], [30, 72], [92, 96], [70, 8], [118, 62], [44, 108]][i]
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path className="spark" style={{ animationDelay: `${-i * 0.43}s` }} fill="#fff" d="M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10 Z" />
              </g>
            )
          })}
        </>
      )}
    </svg>
  )
}
