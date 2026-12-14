import { useEffect, useRef, useState } from 'react'

// Drag pakai pointer events, jadi jalan di mouse dan layar sentuh.
// Gerakan jari digabung per frame (requestAnimationFrame): layar sentuh bisa mengirim
// 120+ event per detik, dan tiap event me-render ulang seluruh papan kalau tidak digabung.
export function useDrag(onDrop) {
  const [drag, setDrag] = useState(null) // { card, x, y, tilt, over }
  const start = useRef(null)
  const dropRef = useRef(onDrop)
  dropRef.current = onDrop

  useEffect(() => {
    let raf = 0
    let latest = null
    const locAt = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-loc]')
      return el ? Number(el.dataset.loc) : null
    }
    const flush = () => {
      raf = 0
      const s = start.current
      const e = latest
      if (!s || !e) return
      const tilt = Math.max(-18, Math.min(18, (e.clientX - s.lastX) * 1.5))
      s.lastX = e.clientX
      setDrag({ card: s.card, x: e.clientX, y: e.clientY, tilt, over: locAt(e) })
    }
    const move = (e) => {
      const s = start.current
      if (!s || e.pointerId !== s.id) return
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 6) return
      s.moved = true
      latest = { clientX: e.clientX, clientY: e.clientY }
      if (!raf) raf = requestAnimationFrame(flush)
    }
    const end = (e) => {
      const s = start.current
      if (!s || e.pointerId !== s.id) return
      cancelAnimationFrame(raf)
      raf = 0
      latest = null
      start.current = null
      setDrag(null)
      const loc = locAt(e)
      if (e.type === 'pointerup' && s.moved && loc !== null) dropRef.current(s.card.uid, loc)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    return () => {
      cancelAnimationFrame(raf)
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
