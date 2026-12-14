import { useEffect, useRef } from 'react'
import { isLow } from '../game/gfx.js'

// Canvas WebGL kecil untuk efek air. scale < 1 supaya ringan.
// Mode Hemat: resolusi lebih kecil, 30 fps, tanpa antialias.
export default function ShaderCanvas({ frag, className, scale = 0.5, speed }) {
  const ref = useRef(null)

  useEffect(() => {
    const low = isLow()
    const canvas = ref.current
    const k = scale * (low ? 0.6 : 1)
    canvas.width = Math.max(1, canvas.offsetWidth * k)
    canvas.height = Math.max(1, canvas.offsetHeight * k)
    const gl = canvas.getContext('webgl', low ? { antialias: false, powerPreference: 'low-power' } : undefined)
    if (!gl) return
    const prog = gl.createProgram()
    const shaders = [[gl.VERTEX_SHADER, 'attribute vec2 v; void main(){ gl_Position = vec4(v,0,1); }'], [gl.FRAGMENT_SHADER, frag]]
    for (const [type, src] of shaders) {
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
    const gap = low ? 1000 / 30 : 0
    let frame
    let last = performance.now()
    let t = 0
    const tick = (now) => {
      frame = requestAnimationFrame(tick)
      if (now - last < gap) return
      t += ((now - last) / 1000) * (speed?.current ?? 1) // waktu dipercepat saat kartu digerakkan
      last = now
      gl.uniform1f(time, t)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [frag, scale, speed])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
