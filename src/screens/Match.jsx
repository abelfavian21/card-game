import { useEffect, useState } from 'react'
import Game from '../Game.jsx'
import { byId } from '../game/cards.js'
import { DECK_SIZE, explain, fetchActiveSlot, fetchDecks, startRanked } from '../lib/api.js'

// Muat deck aktif dulu (dan daftarkan match ranked), baru mulai pertandingan
export default function Match({ ranked, onExit, onEditDeck }) {
  const [ready, setReady] = useState(null)
  const [problem, setProblem] = useState('')
  const [round, setRound] = useState(0)

  useEffect(() => {
    let alive = true
    const load = async () => {
      const [d, p] = await Promise.all([fetchDecks(), fetchActiveSlot()])
      if (!alive) return
      if (d.error || p.error) return setProblem('Deck tidak bisa dimuat. Cek koneksimu.')
      const deck = d.data.find((x) => x.slot === p.data.active_deck)?.cards.filter((id) => byId[id]) || []
      if (deck.length !== DECK_SIZE) return setProblem(`Deck aktif harus berisi ${DECK_SIZE} kartu.`)
      if (!ranked) return setReady({ deck })
      const { data, error } = await startRanked()
      if (!alive) return
      if (error) return setProblem(explain(error))
      setReady({ deck, match: { id: data.match_id, cubes: data.cubes } })
    }
    load()
    return () => { alive = false }
  }, [ranked, round])

  const next = () => { setReady(null); setRound((r) => r + 1) }

  if (ready) return <Game key={round} deck={ready.deck} match={ready.match} onNext={next} onExit={onExit} />
  return (
    <div className="auth">
      <div className="auth-box">
        <h1>{problem ? 'Belum siap' : 'Memuat deck…'}</h1>
        {problem && <p className="auth-msg error">{problem}</p>}
        {problem && <button className="auth-submit" onClick={onEditDeck}>Atur deck</button>}
        <button className="close" onClick={onExit}>Kembali</button>
      </div>
    </div>
  )
}
