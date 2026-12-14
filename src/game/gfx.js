import { useSyncExternalStore } from 'react'

// Kualitas grafis: 'normal' atau 'low' (Hemat). Semua efek tetap ada di mode Hemat,
// hanya dibuat lebih ringan (resolusi efek, kecepatan update, jumlah partikel).
// Kalau belum pernah dipilih: HP / layar sentuh otomatis Hemat, desktop Normal.
const KEY = 'gfx'
const listeners = new Set()

const detect = () => {
  try {
    const touch = matchMedia('(pointer: coarse)').matches
    const small = Math.min(screen.width, screen.height) <= 820
    return touch && small ? 'low' : 'normal'
  } catch {
    return 'normal'
  }
}

let mode = (() => {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'low' || v === 'normal') return v
  } catch { /* penyimpanan diblokir: pakai deteksi */ }
  return detect()
})()

const apply = () => { document.documentElement.dataset.gfx = mode }

export const getGfx = () => mode
export const isLow = () => mode === 'low'
export function setGfx(next) {
  mode = next === 'low' ? 'low' : 'normal'
  try { localStorage.setItem(KEY, mode) } catch { /* abaikan */ }
  apply()
  listeners.forEach((f) => f())
}
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f) }
export const useGfx = () => useSyncExternalStore(subscribe, getGfx)

apply() // dipasang sebelum React render, jadi tidak ada kedipan
