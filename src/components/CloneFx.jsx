import { useEffect, useRef } from 'react'
import Card from './Card.jsx'

const center = (el, fallback) => {
  if (!el) return fallback
  const r = el.getBoundingClientRect()
  return [r.left + r.width / 2, r.top + r.height / 2]
}
const at = ([x, y], scale) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`

// 1) bayangan melesat ke musuh  2) kartu hitam muncul di tengah  3) terungkap  4) masuk ke kartu pilihan
export default function CloneFx({ clone, onDone }) {
  const shadow = useRef(null)
  const card = useRef(null)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    const mid = [window.innerWidth / 2, window.innerHeight / 2]
    const from = center(document.querySelector(`.board [data-uid="${clone.source}"]`), mid)
    const enemy = center(document.querySelector(`[data-score="${clone.loc}-1"]`), [mid[0], 60])
    const hand = center(document.querySelector(`.hand [data-uid="${clone.uid}"]`), [mid[0], window.innerHeight - 80])
    const a = shadow.current.animate([
      { transform: at(from, 0.5), opacity: 0 },
      { transform: at(from, 0.8), opacity: 1, offset: 0.2 },
      { transform: at(enemy, 1.3), opacity: 1, offset: 0.75 },
      { transform: at(enemy, 2), opacity: 0 },
    ], { duration: 900, easing: 'ease-in', fill: 'both' })
    const b = card.current.animate([
      { transform: at(enemy, 0.2), opacity: 0 },
      { transform: at(mid, 1.15), opacity: 1, offset: 0.2 },
      { transform: at(mid, 1), opacity: 1, offset: 0.78 },
      { transform: at(hand, 0.55), opacity: 1 },
    ], { duration: 2900, delay: 700, easing: 'ease-in-out', fill: 'both' })
    b.onfinish = () => done.current()
    return () => { a.cancel(); b.cancel() }
  }, [clone])

  return (
    <div className="clone-fx" aria-hidden="true">
      <span ref={shadow} className="clone-shadow" />
      <span ref={card} className="clone-card">
        <Card card={{ uid: 'clone-preview', id: clone.cardId, bonus: 0 }} tabIndex={-1} />
      </span>
    </div>
  )
}
