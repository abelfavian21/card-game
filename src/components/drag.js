import { useEffect, useRef, useState } from 'react'

// Drag pakai pointer events, jadi jalan di mouse dan layar sentuh
export function useDrag(onDrop) {
  const [drag, setDrag] = useState(null) // { card, x, y, tilt, over }
  const start = useRef(null)
  const dropRef = useRef(onDrop)
  dropRef.current = onDrop

  useEffect(() => {
    const locAt = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-loc]')
      return el ? Number(el.dataset.loc) : null
    }
    const move = (e) => {
      const s = start.current
      if (!s || e.pointerId !== s.id) return
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return
      s.moved = true
      const tilt = Math.max(-18, Math.min(18, (e.clientX - s.lastX) * 1.5))
      s.lastX = e.clientX
      setDrag({ card: s.card, x: e.clientX, y: e.clientY, tilt, over: locAt(e) })
    }
    const end = (e) => {
      const s = start.current
      if (!s || e.pointerId !== s.id) return
      start.current = null
      setDrag(null)
      const loc = locAt(e)
      if (e.type === 'pointerup' && s.moved && loc !== null) dropRef.current(s.card.uid, loc)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
  }, [])

  const grab = (card, e) => {
    if (e.button !== 0) return
    start.current = { card, id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, moved: false }
  }
  return [drag, grab]
}
