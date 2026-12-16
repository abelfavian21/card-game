import { useState } from 'react'
import Lobby from './screens/Lobby.jsx'
import Collection from './screens/Collection.jsx'
import EventSelect from './screens/EventSelect.jsx'
import Profile from './screens/Profile.jsx'
import Event from './screens/Event.jsx'
import Shop from './screens/Shop.jsx'
import Auth from './screens/Auth.jsx'
import Rank from './screens/Rank.jsx'
import Match from './screens/Match.jsx'
import DeckBuilder from './screens/DeckBuilder.jsx'
import { AuthProvider, useAuth } from './auth/AuthProvider.jsx'
import { configured } from './lib/supabase.js'

function Notice({ title, children }) {
  return <div className="auth"><div className="auth-box"><h1>{title}</h1>{children}</div></div>
}

function Screens() {
  const { session, loading, error, signOut } = useAuth()
  // ?tes langsung masuk ke pertandingan (tetap harus login)
  const [screen, setScreen] = useState(() => (location.search.includes('tes') ? 'game' : 'lobby'))
  const back = () => setScreen('lobby')

  if (loading) return <Notice title="Memuat…" />
  if (!session) return <Auth />
  if (error) {
    return (
      <Notice title="Ups">
        <p className="auth-msg error">{error}</p>
        <button className="auth-submit" onClick={signOut}>Keluar</button>
      </Notice>
    )
  }

  if (screen === 'game' || screen === 'ranked') return <Match key={screen} ranked={screen === 'ranked'} onExit={back} onEditDeck={() => setScreen('deck')} />
  if (screen === 'rank') return <Rank onBack={back} onPlay={() => setScreen('ranked')} />
  if (screen === 'deck') return <DeckBuilder onBack={back} />
  if (screen === 'cards') return <Collection onBack={back} />
  if (screen === 'profile') return <Profile onBack={back} onEvent={(id = 'momo') => setScreen(`event-${id}`)} />
  if (screen === 'event') return <EventSelect onBack={back} onOpen={(id) => setScreen(`event-${id}`)} />
  if (screen === 'event-momo' || screen === 'event-anoman') return <Event key={screen} initial={screen.slice(6)} onBack={() => setScreen('event')} />
  if (screen === 'shop') return <Shop onBack={back} />
  return <Lobby onProfile={() => setScreen('profile')} onPlayCpu={() => setScreen('game')} onRanked={() => setScreen('ranked')} onRank={() => setScreen('rank')} onShowCards={() => setScreen('cards')} onShop={() => setScreen('shop')} onEvent={() => setScreen('event')} onDeck={() => setScreen('deck')} />
}

export default function App() {
  if (!configured) {
    return (
      <Notice title="Belum terhubung">
        <p>Isi <b>VITE_SUPABASE_URL</b> dan <b>VITE_SUPABASE_PUBLISHABLE_KEY</b> di file <b>.env</b> (lihat <b>.env.example</b>), lalu jalankan ulang <b>npm run dev</b>.</p>
      </Notice>
    )
  }
  return <AuthProvider><Screens /></AuthProvider>
}
