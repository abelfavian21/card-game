import '../avatar.css'

export const AVATARS = [
  { id: 'nero', name: 'Nero' }, { id: 'owl', name: 'Owl' }, { id: 'astrid', name: 'Astrid' }, { id: 'dagon', name: 'Dagon' },
  { id: 'momo', name: 'Momo Live', event: 'momo' },
  { id: 'anoman', name: 'Anoman Dewa', event: 'anoman' },
]
export const BORDERS = [
  { id: 'gold', name: 'Emas' }, { id: 'violet', name: 'Ungu' }, { id: 'ice', name: 'Es' },
  { id: 'momo', name: 'Momo Royale', event: 'momo' },
  { id: 'anoman', name: 'Mahkota Kencana', event: 'anoman' },
]

export default function Avatar({ avatar = 'nero', border = 'gold', size = 80 }) {
  const live = avatar === 'momo' || avatar === 'anoman'
  const royal = border === 'momo' || border === 'anoman'
  return (
    <span className={`av av-b-${border}`} style={{ '--s': typeof size === 'number' ? `${size}px` : size }} aria-hidden="true">
      {royal && <i className="av-halo" />}
      <span className="av-ring">
        <span className={`av-pic ${live ? 'live' : ''} ${avatar === 'anoman' ? 'an' : ''}`}>
          {avatar === 'momo' && (
            <>
              <i className="av-rays" />
              <img className="base" src="/cards/momo-pop.webp" alt="" />
              <img className="glitch" src="/cards/momo-pop.webp" alt="" />
              <i className="av-orb a" /><i className="av-orb b" /><i className="av-orb c" />
              <i className="av-flash" />
            </>
          )}
          {avatar === 'anoman' && (
            <>
              <i className="av-rays" />
              <img className="base" src="/cards/anoman-pop.webp" alt="" />
              <i className="av-orb a" /><i className="av-orb b" /><i className="av-orb c" />
              <i className="av-flash" />
            </>
          )}
          {!live && <img src={`/cards/${avatar}.jpg`} alt="" />}
        </span>
      </span>
      {royal && (
        <>
          <span className="av-orbit">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ rotate: `${i * 60}deg` }}><b>{i % 2 ? '✦' : border === 'anoman' ? '◆' : '●'}</b></i>)}</span>
          <span className="av-crown">♛</span>
          <span className="av-tag">{border === 'anoman' ? 'ꦲꦤꦺꦴꦩꦤ꧀' : 'モモ'}</span>
        </>
      )}
    </span>
  )
}
