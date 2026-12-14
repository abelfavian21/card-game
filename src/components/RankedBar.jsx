import { useEffect, useRef, useState } from 'react'
import RankBadge from './RankBadge.jsx'
import { sidePower, winner, MAX_TURN } from '../game/reducer.js'
import { stakeOf } from '../game/rank.js'
import { explain, finishRanked } from '../lib/api.js'

// Kubus, Snap, mundur, dan hasil ranked
export default function RankedBar({ state, match, onNext, onExit }) {
  const [mine, setMine] = useState(false)
  const [theirs, setTheirs] = useState(false)
  const [sure, setSure] = useState(false)
  const [end, setEnd] = useState(null) // { result, stake, retreat }
  const [saved, setSaved] = useState(null)
  const [error, setError] = useState('')
  const sent = useRef(false)
  const stake = stakeOf(mine + theirs, state.turn)

  // Bot men-snap kalau mulai giliran 4 sudah unggul di 2 lokasi
  useEffect(() => {
    if (state.turn >= 4 && !state.over && state.locations.filter((l) => sidePower(l, 1) > sidePower(l, 0)).length >= 2) setTheirs(true)
  }, [state.turn])

  const send = async (e) => {
    setError('')
    const { data, error } = await finishRanked(match.id, e.result, e.stake)
    if (error) setError(explain(error))
    else setSaved(data)
  }
  const finish = (result, retreat) => {
    if (sent.current) return
    sent.current = true
    const e = { result, stake, retreat }
    setEnd(e)
    send(e)
  }
  useEffect(() => {
    if (!state.over) return
    const w = winner(state)
    finish(w === 0 ? 'win' : w === 1 ? 'loss' : 'tie', false)
  }, [state.over])

  // Panel muncul sesudah animasi giliran terakhir
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!end) return
    const t = setTimeout(() => setShow(true), end.retreat ? 0 : 3500)
    return () => clearTimeout(t)
  }, [end])

  const delta = saved ? saved.cubes - saved.before : 0

  return (
    <>
      <div className="ranked-bar">
        <RankBadge cubes={saved?.cubes ?? match.cubes} />
        <span className="stake">{stake} kubus{theirs && <small>Bot SNAP!</small>}</span>
        <button className="snap" disabled={mine || !!end || state.turn >= MAX_TURN} onClick={() => setMine(true)}>{mine ? 'SNAPPED' : 'SNAP'}</button>
        <button className="retreat" disabled={!!end} onClick={() => (sure ? finish('loss', true) : setSure(true))} onBlur={() => setSure(false)}>
          {sure ? `Yakin? -${stake}` : 'Mundur'}
        </button>
      </div>

      {show && (
        <div className={`result ${end.result === 'tie' ? 'draw' : end.result === 'win' ? 'win' : 'lose'}`} role="dialog" aria-modal="true">
          <div className="panel">
            <h2>{end.retreat ? 'MUNDUR' : end.result === 'win' ? 'YOU WIN' : end.result === 'loss' ? 'YOU LOSE' : 'DRAW'}</h2>
            {saved ? (
              <>
                <p>{delta > 0 ? `+${delta}` : delta} kubus{end.result === 'loss' && delta === 0 ? ' (dilindungi batas tier)' : ''}</p>
                <RankBadge cubes={saved.cubes} />
              </>
            ) : <p>{error || 'Menyimpan…'}</p>}
            {error && <button className="again" onClick={() => send(end)}>Coba simpan lagi</button>}
            <button className="again" disabled={!saved} onClick={onNext}>Main lagi</button>
            <button className="close" onClick={onExit}>Ke lobby</button>
          </div>
        </div>
      )}
    </>
  )
}
