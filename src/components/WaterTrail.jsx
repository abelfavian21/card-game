import { useEffect, useRef } from 'react'
import { isLow } from '../game/gfx.js'

// Ekor air di belakang kartu yang ditarik: pita ombak + cipratan
export default function WaterTrail({ x, y }) {
  const ref = useRef(null)
  const pos = useRef([x, y])
  pos.current = [x, y]

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    // Mode Hemat: kanvas setengah resolusi (diperbesar CSS, tetap halus) dan percikan lebih sedikit
    const k = isLow() ? 0.5 : 1
    const maxDrops = isLow() ? 45 : 90
    const W = window.innerWidth, H = window.innerHeight
    canvas.width = W * k
    canvas.height = H * k
    g.scale(k, k)
    let points = []
    let drops = []
    let frame
    const tick = (now) => {
      const t = now / 1000
      const [px, py] = pos.current
      const last = points[0]
      const speed = last ? Math.hypot(px - last.x, py - last.y) : 0
      points.unshift({ x: px, y: py, born: t })
      points = points.filter((p) => t - p.born < 0.7)
      for (const p of points) p.y += 2.4 // ekor terus mengalir turun walau kartu diam
      if (drops.length < maxDrops)
        for (let i = 0; i < 1 + Math.min(3, speed / 6); i++)
          drops.push({ x: px + (Math.random() - 0.5) * 90, y: py + Math.random() * 60, vx: (Math.random() - 0.5) * 2, vy: Math.random() * 2, born: t, r: 1 + Math.random() * 3 })

      g.clearRect(0, 0, W, H)
      g.globalCompositeOperation = 'lighter'
      g.lineCap = 'round'
      // [geser, lebar, warna, fase]
      const strands = [[0, 70, '#0a6cff', 0], [-28, 24, '#19c8ff', 2], [28, 24, '#19c8ff', 4], [-10, 6, '#d8fbff', 1], [16, 4, '#d8fbff', 5]]
      for (const [offset, width, color, phase] of strands) {
        g.strokeStyle = color
        for (let i = 1; i < points.length; i++) {
          const at = (p) => {
            const age = t - p.born
            return [p.x + offset * (1 - age) + Math.sin(age * 16 - t * 9 + phase) * 26 * age, p.y]
          }
          const fade = 1 - (t - points[i].born) / 0.7
          g.globalAlpha = Math.max(0, fade) * 0.55
          g.lineWidth = Math.max(1, width * fade)
          g.beginPath()
          g.moveTo(...at(points[i - 1]))
          g.lineTo(...at(points[i]))
          g.stroke()
        }
      }
      drops = drops.filter((d) => t - d.born < 0.6)
      g.fillStyle = '#bdf4ff'
      for (const d of drops) {
        d.x += d.vx
        d.y += (d.vy += 0.25)
        g.globalAlpha = 1 - (t - d.born) / 0.6
        g.beginPath()
        g.arc(d.x, d.y, d.r, 0, 7)
        g.fill()
      }
      g.globalAlpha = 1
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={ref} className="trail" aria-hidden="true" />
}
