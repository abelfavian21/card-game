import { useEffect, useReducer, useRef, useState } from 'react'
import { reducer, newGame, newRankedGame, winner, MAX_TURN } from './game/reducer.js'
import { byId } from './game/cards.js'
import Card from './components/Card.jsx'
import AnomanAura from './components/AnomanAura.jsx'
import Location from './components/Location.jsx'
import { neroReveal, swoosh, quake, gunfire, whirlpool, setMuted, isMuted } from './game/sound.js'
import CrackOverlay from './components/CrackOverlay.jsx'
import Gunfire from './components/Gunfire.jsx'
import ShaderCanvas from './components/ShaderCanvas.jsx'
import { FLOW } from './components/water.js'
import WaterTrail from './components/WaterTrail.jsx'
import Icon from './components/Icon.jsx'
import SoundIcon from './components/SoundIcon.jsx'
import Intro from './components/Intro.jsx'
import ResultPopup from './components/ResultPopup.jsx'
import ClawFx from './components/ClawFx.jsx'
import OwlFx from './components/OwlFx.jsx'
import Wing from './components/Wing.jsx'
import RankedBar from './components/RankedBar.jsx'
import CloneFx from './components/CloneFx.jsx'
import SpellCircle from './components/SpellCircle.jsx'
import { useDrag } from './components/drag.js'

export default function Game({ deck, match, onNext, onExit }) {
  const [state, dispatch] = useReducer(reducer, deck, match ? newRankedGame : newGame)
  const [selected, setSelected] = useState(null)
  const [inspect, setInspect] = useState(null)
  const [mute, setMute] = useState(isMuted)
  const [cloning, setCloning] = useState(null)
  // Bunyikan setiap ada Nero baru muncul di papan (punyamu atau bot)
  const neros = state.locations.flatMap((l) => l.cards.flat()).filter((c) => c.id === 'nero').length
  const before = useRef(0)
  useEffect(() => {
    if (neros > before.current) neroReveal()
    before.current = neros
  }, [neros])
  const evolved = state.locations.flatMap((l) => l.cards.flat()).filter((c) => c.evolved && !byId[c.id].soloPower).length
  const seenEvolved = useRef(0)
  const [cracking, setCracking] = useState(false)
  useEffect(() => {
    const more = evolved > seenEvolved.current
    seenEvolved.current = evolved
    if (!more) {
      if (evolved === 0) setCracking(false)
      return
    }
    setCracking(true)
    quake()
  }, [evolved])
  useEffect(() => {
    if (!cracking) return
    const timer = setTimeout(() => setCracking(false), 3200)
    return () => clearTimeout(timer)
  }, [cracking])
  const shots = state.shots || []
  useEffect(() => { if (shots.length) gunfire() }, [shots.length])
  const waves = state.waves?.length || 0
  const seenWaves = useRef(0)
  // Pusaran hanya muncul di lokasi tempat Noa dibuka
  const [whirls, setWhirls] = useState([])
  const whirl = whirls.length > 0
  useEffect(() => {
    const fresh = (state.waves || []).slice(seenWaves.current)
    seenWaves.current = waves
    setWhirls(fresh)
    if (!fresh.length) return
    whirlpool()
    const timer = setTimeout(() => setWhirls([]), 3200)
    return () => clearTimeout(timer)
  }, [waves])
  const flowSpeed = useRef(1)
  const lastPos = useRef(null)
  const [game, setGame] = useState(1)
  const [intro, setIntro] = useState(true)
  const [showResult, setShowResult] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), 1800)
    return () => clearTimeout(timer)
  }, [game])
  // Popup menunggu efek besar (retakan / pusaran) selesai dulu
  useEffect(() => {
    if (!state.over) return setShowResult(false)
    if (cracking || whirl || cloning) return
    const timer = setTimeout(() => setShowResult(true), 1800)
    return () => clearTimeout(timer)
  }, [state.over, cracking, whirl, cloning])
  const restart = () => {
    setShowResult(false)
    setSelected(null)
    setInspect(null)
    setIntro(true)
    setGame((g) => g + 1)
    dispatch({ type: 'RESET' })
  }
  useEffect(() => { if (state.cloned) { setCloning(state.cloned); swoosh() } else setCloning(null) }, [state.cloned])
  const [drag, grab] = useDrag((uid, loc) => {
    dispatch({ type: 'PLAY', uid, loc }) // reducer menolak kalau energi kurang / lokasi penuh
    setSelected(null)
  })
  // Makin cepat kartu digerakkan, makin deras airnya
  if (drag) {
    const moved = lastPos.current ? Math.hypot(drag.x - lastPos.current.x, drag.y - lastPos.current.y) : 0
    flowSpeed.current = Math.min(3, 1 + moved / 8)
    lastPos.current = drag
  } else lastPos.current = null
  const me = state.players[0]
  const shown = drag?.card || me.hand.find((c) => c.uid === (inspect || selected))
  const result = winner(state)

  const place = (loc) => {
    if (!selected) return
    dispatch({ type: 'PLAY', uid: selected, loc })
    setSelected(null)
  }

  return (
    <main className={cracking ? 'quaking' : ''}>
      {cracking && <CrackOverlay />}
      {state.flights?.map((f) => <OwlFx key={f.uid} flight={f} />)}
      {state.kills?.map((k, i) => <ClawFx key={k.key} kill={k} delay={i * 700} />)}
      {shots.map((s) => <Gunfire key={s.uid} shot={s} />)}
      <header className="hud">
        <button className="icon-btn" aria-label="Kembali ke lobby" onClick={onExit}><Icon name="back" /></button>

        <div className="chip turn">
          <small>Giliran {state.turn}/{MAX_TURN}</small>
          <span className="pips">
            {Array.from({ length: MAX_TURN }, (_, i) => <i key={i} className={i < state.turn ? 'on' : ''} />)}
          </span>
        </div>

        <div className="chip energy">
          <span className="crystal"><b key={me.energy}>{me.energy}</b></span>
          <small>Energi</small>
        </div>

        <button className="icon-btn" aria-label={mute ? 'Nyalakan suara' : 'Matikan suara'} aria-pressed={!mute}
          onClick={() => { setMuted(!mute); setMute(!mute) }}>
          <SoundIcon off={mute} />
        </button>

        {state.over ? (
          <button className="end-btn" disabled={!!match} onClick={restart}>{match ? 'Selesai' : 'Main lagi'}</button>
        ) : (
          <button className="end-btn" onClick={() => { setSelected(null); dispatch({ type: 'END_TURN' }) }}>Akhiri giliran</button>
        )}
      </header>


      {match && <RankedBar state={state} match={match} onNext={onNext} onExit={onExit} />}

      <div className="board">
        {state.locations.map((l, i) => (
          <Location key={l.name} index={i} location={l} hidden={!selected && !drag} hover={drag?.over === i} whirl={whirls.find((w) => w.loc === i)} onClick={() => place(i)} />
        ))}
      </div>

      <div className="hand">
        {me.hand.map((c, n) => (
          <span key={`${game}-${c.uid}`} className="deal" style={{ animationDelay: intro ? `${1.1 + n * 0.14}s` : '0s' }}>
          <Card card={c} selected={selected === c.uid} lifted={drag?.card.uid === c.uid || cloning?.uid === c.uid}
              className={state.choose ? 'pickable' : ''}
              locked={!state.choose && (state.over || byId[c.id].cost > me.energy)}
              onPointerEnter={() => setInspect(c.uid)}
              onPointerDown={(e) => { setInspect(c.uid); if (!state.choose && !state.over && byId[c.id].cost <= me.energy) { grab(c, e); if (c.id === 'nero') swoosh() } }}
              onClick={() => state.choose ? dispatch({ type: 'CLONE', uid: c.uid }) : setSelected(!state.over && byId[c.id].cost <= me.energy ? c.uid : null)} />
          </span>
        ))}
      </div>

      {state.choose && <p className="pick-hint" role="status">Supreme: pilih kartu di tanganmu untuk diubah jadi tiruan</p>}
      {cloning && <CloneFx clone={cloning} onDone={() => setCloning(null)} />}

      <div className="info" aria-live="polite">
        {shown ? (
          <>
            <b>{byId[shown.id].name}</b> · Energi {byId[shown.id].cost} · Poin {byId[shown.id].power}
            <p>{byId[shown.id].text || 'Tidak punya ability.'}</p>
          </>
        ) : <p>Arahkan atau tarik kartu untuk melihat ability.</p>}
      </div>

      {drag?.card.id === 'noa' && <WaterTrail x={drag.x} y={drag.y} />}

      {drag?.card.id === 'momo' && [3, 2, 1].map((n) => (
        <div key={n} className={`ghost momo echo t${n}`} style={{ left: drag.x, top: drag.y, rotate: `${drag.tilt}deg`, transitionDuration: `${n * 0.09}s` }} aria-hidden="true">
          <span className="frame">
            <img src={byId.momo.image} alt="" />
            <img src={byId.momo.popout} alt="" />
          </span>
        </div>
      ))}

      {drag && (
        <div className={`ghost ${drag.card.id === 'momo' ? 'momo' : ''} ${drag.card.id === 'anoman' ? 'anoman' : ''}`} style={{ left: drag.x, top: drag.y, rotate: `${drag.tilt}deg` }}>
          {drag.card.id === 'supreme' && <SpellCircle />}
          {drag.card.id === 'anoman' && <AnomanAura />}
          {drag.card.id === 'owl' && <span className="flap"><Wing side="left" /><Wing side="right" /></span>}
          <Card card={drag.card} className="held" />
          {drag.card.id === 'noa' && <ShaderCanvas frag={FLOW} className="flow" speed={flowSpeed} />}
        </div>
      )}

      {intro && <Intro key={game} />}
      {showResult && !match && <ResultPopup result={result} state={state} onAgain={restart} />}
    </main>
  )
}
