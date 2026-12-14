// Semua suara disintesis pakai Web Audio. Kalau punya file audio sendiri,
// ganti isi fungsi dengan: new Audio('/sfx/nama.mp3').play()
let ctx
let muted = false
export const setMuted = (v) => { muted = v }
export const isMuted = () => muted

function audio() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function envelope(a, t, peak, attack, length) {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + length)
  g.connect(a.destination)
  return g
}

function noise(a, t, { from, to, peak, attack, length, q = 1 }) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * length), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const src = a.createBufferSource()
  src.buffer = buf
  const f = a.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = q
  f.frequency.setValueAtTime(from, t)
  f.frequency.exponentialRampToValueAtTime(to, t + length)
  src.connect(f).connect(envelope(a, t, peak, attack, length))
  src.start(t)
}

// Tebasan: desis cepat
export function swoosh() {
  if (muted) return
  const a = audio()
  noise(a, a.currentTime, { from: 500, to: 6000, peak: 0.5, attack: 0.08, length: 0.3, q: 2 })
}

// Kartu dibuka: tebasan, dentang pedang, lalu sorakan
export function neroReveal() {
  if (muted) return
  swoosh()
  const a = audio()
  const t = a.currentTime + 0.18
  for (const hz of [1250, 2130, 3370, 4720]) {
    const o = a.createOscillator()
    o.type = 'triangle'
    o.frequency.value = hz
    o.connect(envelope(a, t, 0.12, 0.005, 0.9))
    o.start(t)
    o.stop(t + 1)
  }
  noise(a, t + 0.1, { from: 700, to: 1100, peak: 0.35, attack: 0.4, length: 1.6, q: 0.8 })
  noise(a, t + 0.2, { from: 1800, to: 2400, peak: 0.12, attack: 0.5, length: 1.4 })
}

// Gempa: gemuruh rendah + dentuman retak
export function quake() {
  if (muted) return
  // Teriakan Dagon. Mau ganti suara? Timpa public/sfx/dagon.mp3
  setTimeout(() => new Audio('/sfx/dagon.mp3').play().catch(() => {}), 450)
  const a = audio()
  const t = a.currentTime
  noise(a, t, { from: 120, to: 45, peak: 0.9, attack: 0.05, length: 2, q: 0.7 })
  noise(a, t, { from: 2500, to: 300, peak: 0.5, attack: 0.01, length: 0.35 })
  const o = a.createOscillator()
  o.frequency.setValueAtTime(70, t)
  o.frequency.exponentialRampToValueAtTime(28, t + 1.5)
  o.connect(envelope(a, t, 0.8, 0.02, 1.6))
  o.start(t)
  o.stop(t + 1.7)
}

// Minigun: motor berputar, tembakan sangat rapat, lalu selongsong jatuh
export function gunfire() {
  if (muted) return
  const a = audio()
  const t = a.currentTime

  const motor = a.createOscillator()
  motor.type = 'sawtooth'
  motor.frequency.setValueAtTime(60, t)
  motor.frequency.exponentialRampToValueAtTime(420, t + 0.3)
  motor.frequency.setValueAtTime(420, t + 1.5)
  motor.frequency.exponentialRampToValueAtTime(50, t + 2.1)
  motor.connect(envelope(a, t, 0.07, 0.2, 2.1))
  motor.start(t)
  motor.stop(t + 2.1)

  for (let i = 0; i < 55; i++) { // sekitar 45 peluru per detik
    const at = t + 0.25 + i * 0.022
    noise(a, at, { from: 2600, to: 250, peak: 0.4, attack: 0.002, length: 0.05, q: 0.6 })
    noise(a, at, { from: 160, to: 70, peak: 0.6, attack: 0.002, length: 0.045 })
  }

  for (let i = 0; i < 9; i++) // selongsong berdenting
    noise(a, t + 0.7 + i * 0.13 + Math.random() * 0.06, { from: 5200, to: 4800, peak: 0.18, attack: 0.002, length: 0.09, q: 18 })
}

// Pusaran air: gulungan ombak, deburan, dan gelembung
export function whirlpool() {
  if (muted) return
  const a = audio()
  const t = a.currentTime
  noise(a, t, { from: 250, to: 1400, peak: 0.6, attack: 1.1, length: 3, q: 0.8 })
  noise(a, t + 0.3, { from: 3500, to: 700, peak: 0.25, attack: 0.5, length: 2.4, q: 0.6 })
  for (let i = 0; i < 6; i++) // ombak bergulung
    noise(a, t + i * 0.4, { from: 180, to: 500, peak: 0.45, attack: 0.18, length: 0.45, q: 2 })
  for (let i = 0; i < 28; i++) { // gelembung
    const at = t + Math.random() * 2.6
    const hz = 250 + Math.random() * 600
    const o = a.createOscillator()
    o.frequency.setValueAtTime(hz, at)
    o.frequency.exponentialRampToValueAtTime(hz * 2.2, at + 0.08)
    o.connect(envelope(a, at, 0.1, 0.01, 0.1))
    o.start(at)
    o.stop(at + 0.12)
  }
}

// Cakaran: tiga sayatan tajam beruntun + hantaman berat
export function claw() {
  if (muted) return
  const a = audio()
  const t = a.currentTime
  for (let i = 0; i < 3; i++) noise(a, t + i * 0.09, { from: 7000, to: 900, peak: 0.6, attack: 0.01, length: 0.22, q: 3 })
  noise(a, t + 0.2, { from: 220, to: 60, peak: 0.9, attack: 0.01, length: 0.45, q: 1 })
}
