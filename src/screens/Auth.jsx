import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const USERNAME = /^[A-Za-z0-9_]{3,16}$/

// Pesan error Supabase Auth -> bahasa Indonesia
function explain(error) {
  const m = (error.message || '').toLowerCase()
  if (m.includes('invalid login')) return 'Email atau password salah.'
  if (m.includes('not confirmed')) return 'Email belum dikonfirmasi. Cek kotak masuk emailmu.'
  if (m.includes('already registered') || m.includes('already been registered')) return 'Email ini sudah terdaftar. Silakan masuk.'
  if (m.includes('password')) return 'Password minimal 6 karakter.'
  if (m.includes('rate limit') || m.includes('too many')) return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
  if (m.includes('database error')) return 'Username tidak valid atau sudah dipakai.'
  if (m.includes('fetch')) return 'Tidak bisa terhubung ke server. Cek koneksi internetmu.'
  return 'Terjadi kesalahan. Coba lagi sebentar.'
}

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const register = mode === 'register'
  const switchMode = (next) => { setMode(next); setMessage({ type: '', text: '' }) }

  const submit = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })
    if (register && !USERNAME.test(username)) {
      return setMessage({ type: 'error', text: 'Username 3-16 karakter: huruf, angka, atau garis bawah.' })
    }
    setBusy(true)
    try {
      if (register) {
        const free = await supabase.rpc('username_available', { p_username: username })
        if (free.error) throw free.error
        if (!free.data) return setMessage({ type: 'error', text: 'Username sudah dipakai.' })
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username } } })
        if (error) throw error
        // Kalau konfirmasi email aktif di Supabase, belum ada sesi sampai emailnya diklik
        if (!data.session) {
          setMode('login')
          setMessage({ type: 'ok', text: 'Akun dibuat. Cek emailmu untuk konfirmasi, lalu masuk.' })
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) {
      setMessage({ type: 'error', text: explain(err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <form className="auth-box" onSubmit={submit}>
        <h1>{register ? 'Daftar' : 'Masuk'}</h1>

        <div className="auth-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={!register} className={!register ? 'on' : ''} onClick={() => switchMode('login')}>Masuk</button>
          <button type="button" role="tab" aria-selected={register} className={register ? 'on' : ''} onClick={() => switchMode('register')}>Daftar</button>
        </div>

        {register && (
          <label>
            Username
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" maxLength={16} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6}
            autoComplete={register ? 'new-password' : 'current-password'} required />
        </label>

        {message.text && <p className={`auth-msg ${message.type}`} role="alert">{message.text}</p>}

        <button className="auth-submit" disabled={busy}>{busy ? 'Tunggu…' : register ? 'Buat akun' : 'Masuk'}</button>
        {register && <small>Akun baru dapat 1.000 coin, 300 gem, dan 5 kartu starter.</small>}
      </form>
    </div>
  )
}
