import { useEffect, useRef } from 'react'

// Peluru ditembakkan dari kartu penembak ke angka skor lawan
export default function Gunfire({ shot }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const card = document.querySelector(`.board [data-uid="${shot.uid}"]`)
    const score = document.querySelector(`[data-score="${shot.loc}-${shot.target}"]`)
    if (!card || !score) return
    const a = card.getBoundingClientRect()
    const b = score.getBoundingClientRect()
    const from = [a.left + a.width * 0.56, a.top + a.height * 0.25]
    const to = [b.left + b.width / 2, b.top + b.height / 2]
    const bullets = Array.from({ length: 18 }, (_, i) => ({
      delay: i * 0.055, dx: (Math.random() - 0.5) * 22, dy: (Math.random() - 0.5) * 16,
    }))
    const t0 = performance.now()
    let frame
    const tick = (now) => {
      const t = (now - t0) / 1000
      g.clearRect(0, 0, canvas.width, canvas.height)
      for (const s of bullets) {
        const p = (t - s.delay) / 0.2
        if (p < 0) continue
        const end = [to[0] + s.dx, to[1] + s.dy]
        const at = (k) => [from[0] + (end[0] - from[0]) * k, from[1] + (end[1] - from[1]) * k]
        if (p < 1) {
          const head = at(p)
          const tail = at(Math.max(0, p - 0.3))
          g.lineCap = 'round'
          for (const [width, color] of [[8, '#ff7a0066'], [3, '#fff3b0']]) {
            g.lineWidth = width
            g.strokeStyle = color
            g.beginPath()
            g.moveTo(...tail)
            g.lineTo(...head)
            g.stroke()
          }
        } else if (p < 2) { // percikan saat kena
          g.strokeStyle = `rgba(255,190,60,${2 - p})`
          g.lineWidth = 2
          for (let k = 0; k < 6; k++) {
            const r = (p - 1) * 26, ang = k + s.dx
            g.beginPath()
            g.moveTo(end[0] + Math.cos(ang) * r, end[1] + Math.sin(ang) * r)
            g.lineTo(end[0] + Math.cos(ang) * (r + 6), end[1] + Math.sin(ang) * (r + 6))
            g.stroke()
          }
        }
      }
      if (t > 0.3 && t < 1.6) {
        g.font = '900 28px Anton, Impact, sans-serif'
        g.textAlign = 'center'
        g.fillStyle = '#ff4133'
        g.fillText('-3', to[0], to[1] - 16 - (t - 0.3) * 22)
      }
      if (t < 1.6) frame = requestAnimationFrame(tick)
      else g.clearRect(0, 0, canvas.width, canvas.height)
    }
    frame = requestAnimationFrame(tick)
    score.classList.add('hit')
    return () => {
      cancelAnimationFrame(frame)
      score.classList.remove('hit')
    }
  }, [shot])

  return <canvas ref={ref} className="gunfire" aria-hidden="true" />
}
