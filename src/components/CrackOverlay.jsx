import { isLow } from '../game/gfx.js'
import { useEffect, useRef } from 'react'

// Retakan: canvas 2D resolusi penuh. Api: shader WebGL (noise), bukan bentuk kartun.
const R = (a, b) => a + Math.random() * (b - a)

// Garis patah bergerigi (midpoint displacement)
function jagged(a, b, rough, depth) {
  if (!depth) return [a, b]
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const off = R(-rough, rough) * len
  const m = [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / len) * off, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / len) * off]
  return [...jagged(a, m, rough, depth - 1), ...jagged(m, b, rough, depth - 1).slice(1)]
}

function buildCracks(w, h) {
  const cx = w / 2, cy = h * 0.48, reach = Math.hypot(w, h) * 0.6
  const lines = [], mains = []
  const add = (pts, width, delay) => lines.push({ pts, width, delay })
  const n = 13
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + R(-0.2, 0.2)
    const len = reach * R(0.6, 1.05)
    const pts = jagged([cx, cy], [cx + Math.cos(ang) * len, cy + Math.sin(ang) * len], 0.14, 6)
    mains.push(pts)
    add(pts, R(5, 11), 0)
    for (let k = 0; k < 4; k++) { // cabang
      const at = Math.floor(R(6, pts.length - 6))
      const s = pts[at], dir = ang + R(0.4, 1.1) * (Math.random() < 0.5 ? -1 : 1), l = R(40, 170)
      add(jagged(s, [s[0] + Math.cos(dir) * l, s[1] + Math.sin(dir) * l], 0.2, 4), R(1, 3), at / pts.length)
    }
  }
  for (const ring of [0.08, 0.2, 0.4]) { // retak melingkar penghubung
    mains.forEach((pts, i) => {
      const next = mains[(i + 1) % mains.length]
      if (Math.random() < 0.7)
        add(jagged(pts[Math.floor(pts.length * ring * R(0.8, 1.2))], next[Math.floor(next.length * ring * R(0.8, 1.2))], 0.16, 4), R(1.2, 3.5), ring)
    })
  }
  return lines
}

// Gambar pita yang makin tipis ke ujung
function ribbon(g, pts, width, part, color, dx = 0, dy = 0) {
  const n = Math.floor((pts.length - 1) * part)
  g.strokeStyle = color
  for (let i = 0; i < n; i++) {
    g.lineWidth = Math.max(0.4, width * (1 - i / pts.length))
    g.beginPath()
    g.moveTo(pts[i][0] + dx, pts[i][1] + dy)
    g.lineTo(pts[i + 1][0] + dx, pts[i + 1][1] + dy)
    g.stroke()
  }
}

const FRAG = `
precision highp float;
uniform vec2 res; uniform float time;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = vec2(uv.x * res.x / res.y * 5., uv.y * 4.);
  vec2 q = vec2(fbm(p + vec2(0., -time*1.8)), fbm(p + vec2(5.2, -time*2.3)));
  float n = fbm(p * 1.3 + q * 1.8 + vec2(0., -time*3.2));
  float side = pow(abs(uv.x - .5) * 2., 3.) * .25;
  float f = clamp((n * 1.9 - .35) - uv.y * (2.1 - side * 4.), 0., 1.);
  vec3 col = vec3(1.6 * f, 1.5 * f * f * f + .25 * f * f, 1.3 * pow(f, 6.));
  float a = smoothstep(.02, .45, f);
  gl_FragColor = vec4(min(col, 1.) * a, a);
}`

function startFire(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true })
  if (!gl) return () => {}
  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 v; void main(){ gl_Position = vec4(v,0,1); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const v = gl.getAttribLocation(prog, 'v')
  gl.enableVertexAttribArray(v)
  gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0)
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.uniform2f(gl.getUniformLocation(prog, 'res'), canvas.width, canvas.height)
  const time = gl.getUniformLocation(prog, 'time')
  return (t) => { gl.uniform1f(time, t); gl.drawArrays(gl.TRIANGLES, 0, 3) }
}

export default function CrackOverlay() {
  const crackRef = useRef(null)
  const fireRef = useRef(null)
  const sparkRef = useRef(null)

  useEffect(() => {
    const w = window.innerWidth, h = window.innerHeight
    const low = isLow() // mode Hemat: resolusi kanvas lebih rendah
    const dpr = low ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    const fk = low ? 0.25 : 0.35
    const sk = low ? 0.5 : 1
    const canvas = crackRef.current, fire = fireRef.current
    canvas.width = w * dpr
    canvas.height = h * dpr
    fire.width = w * fk // api cukup resolusi rendah, diperbesar tetap halus
    fire.height = h * fk
    const sparks = sparkRef.current
    sparks.width = w * sk
    sparks.height = h * sk
    const e2 = sparks.getContext('2d')
    e2.scale(sk, sk)
    const g = canvas.getContext('2d')
    g.scale(dpr, dpr)
    g.lineCap = 'round'
    const lines = buildCracks(w, h)
    const embers = Array.from({ length: 60 }, () => ({ x: R(0, w), y: h + R(0, h * 0.5), v: R(120, 420), s: R(0.6, 2.4), p: R(0, 6) }))
    const drawFire = startFire(fire)
    let frame
    let done = false
    const t0 = performance.now()
    const tick = (now) => {
      const t = (now - t0) / 1000
      // Retakan hanya digambar ulang selama masih menjalar, setelah itu diam
      if (!done) {
        done = t > 0.6
        g.clearRect(0, 0, w, h)
        const grow = (d) => Math.max(0, Math.min(1, (t - d * 0.3) / 0.28))
        for (const l of lines) ribbon(g, l.pts, l.width * 2.6, grow(l.delay), '#ff4a0040') // pendar
        for (const l of lines) {
          const part = grow(l.delay)
          ribbon(g, l.pts, l.width, part, '#ff6a10')
          ribbon(g, l.pts, l.width * 0.7, part, '#0b0200') // celah gelap
          ribbon(g, l.pts, l.width * 0.18, part, '#ffc86a', -l.width * 0.3, -l.width * 0.3) // bibir pecahan
        }
      }
      // bara beterbangan
      e2.clearRect(0, 0, w, h)
      for (const e of embers) {
        const y = e.y - e.v * t, x = e.x + Math.sin(t * 3 + e.p) * 18
        e2.fillStyle = `rgb(255,${120 + (e.s * 50) | 0},40)`
        e2.fillRect(x, y, e.s * 1.6, e.s * 3.5)
      }
      drawFire(t)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="crack" aria-hidden="true">
      <canvas ref={fireRef} />
      <canvas ref={crackRef} />
      <canvas ref={sparkRef} />
    </div>
  )
}
