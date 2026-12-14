// Lingkaran sihir hitam-putih di belakang Supreme saat ditarik
export default function SpellCircle() {
  const ring = (r, props) => <circle cx="0" cy="0" r={r} fill="none" {...props} />
  const star = (n, r, skip) => Array.from({ length: n }, (_, i) => {
    const a = ((i * skip) % n) / n * Math.PI * 2
    return `${Math.cos(a) * r},${Math.sin(a) * r}`
  }).join(' ')
  return (
    <svg className="spell" viewBox="-110 -110 220 220" aria-hidden="true">
      <g className="spin">
        {ring(104, { stroke: '#000', strokeWidth: 8 })}
        {ring(104, { stroke: '#fff', strokeWidth: 2 })}
        {ring(90, { stroke: '#fff', strokeWidth: 6, strokeDasharray: '3 7 12 7' })}
      </g>
      <g className="spin back">
        <polygon points={star(7, 80, 3)} fill="none" stroke="#000" strokeWidth="5" />
        <polygon points={star(7, 80, 3)} fill="none" stroke="#fff" strokeWidth="1.5" />
        {ring(58, { stroke: '#000', strokeWidth: 7, strokeDasharray: '20 8' })}
        {ring(50, { stroke: '#fff', strokeWidth: 2 })}
      </g>
    </svg>
  )
}
