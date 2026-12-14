import { useEffect, useRef } from 'react'
import Wing from './Wing.jsx'

// 3 burung hantu terbang dari kartu OWL ke skor tiap lokasi, lalu muncul "+3"
export default function OwlFx({ flight }) {
  const box = useRef(null)

  useEffect(() => {
    const card = document.querySelector(`.board [data-uid="${flight.uid}"]`)
    if (!card) return
    const c = card.getBoundingClientRect()
    const from = [c.left + c.width / 2, c.top + c.height / 2]
    const running = [...box.current.children].map((el, i) => {
      const score = document.querySelector(`[data-score="${i}-${flight.player}"]`)
      if (!score) return null
      const s = score.getBoundingClientRect()
      const to = [s.left + s.width / 2, s.top + s.height / 2]
      const at = ([x, y], scale) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`
      return el.animate([
        { transform: at(from, 0.3), opacity: 0 },
        { transform: at([(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 110], 1.5), opacity: 1, offset: 0.45 },
        { transform: at(to, 0.8), opacity: 1, offset: 0.8 },
        { transform: at([to[0], to[1] - 30], 1), opacity: 0 },
      ], { duration: 1800, delay: i * 180, easing: 'ease-in-out', fill: 'both' })
    })
    return () => running.forEach((a) => a?.cancel())
  }, [flight])

  return (
    <div ref={box} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="owl-fly">
          <Wing side="left" /><i className="owl-body" /><Wing side="right" />
          <b>+3</b>
        </span>
      ))}
    </div>
  )
}
