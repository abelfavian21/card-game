import { useEffect, useRef } from 'react'
import Card from './Card.jsx'
import { claw } from '../game/sound.js'

// Kartu korban muncul sekilas, dicakar, lalu lenyap. Lycros ikut bergetar.
export default function ClawFx({ kill, delay }) {
  const ref = useRef(null)

  useEffect(() => {
    const box = ref.current
    const side = document.querySelector(`[data-loc="${kill.loc}"] .side-${kill.player}`)
    if (!side) return
    const r = side.getBoundingClientRect()
    box.style.left = `${r.left + r.width / 2}px`
    box.style.top = `${r.top + r.height / 2}px`
    const running = [box.animate([
      { opacity: 0, scale: 1.3 },
      { opacity: 1, scale: 1, offset: 0.15 },
      { opacity: 1, scale: 1, filter: 'brightness(1)', offset: 0.6 },
      { opacity: 0, scale: 0.6, rotate: '12deg', filter: 'brightness(.2) sepia(1) hue-rotate(-50deg) saturate(6)' },
    ], { duration: 1500, delay, fill: 'both' })]
    const timer = setTimeout(() => {
      claw()
      const hunter = document.querySelector(`.board [data-uid="${kill.by}"]`)
      if (hunter) running.push(hunter.animate(
        { translate: ['0', '-7px 3px', '7px -3px', '-6px -2px', '6px 2px', '-3px 0', '0'] },
        { duration: 500, iterations: 2 }))
    }, delay + 350)
    return () => { clearTimeout(timer); running.forEach((a) => a.cancel()) }
  }, [kill, delay])

  return (
    <div ref={ref} className="claw-fx" style={{ '--delay': `${delay + 350}ms` }} aria-hidden="true">
      <Card card={{ uid: 'victim', id: kill.cardId, bonus: 0 }} tabIndex={-1} />
      {[0, 1, 2].map((i) => <i key={i} style={{ '--i': i }} />)}
    </div>
  )
}
