import '../banner.css'

export const BANNERS = [
  { id: 'default', name: 'Arena' },
  { id: 'sunset', name: 'Senja' },
  { id: 'neon', name: 'Neon' },
  { id: 'momo', name: 'Momo Bubble', special: true },
]

export default function Banner({ id = 'default', children }) {
  return (
    <div className={`bn bn-${id}`}>
      {id === 'momo' && (
        <div className="bn-fx" aria-hidden="true">
          <i className="bn-rays" />
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} className="bn-bubble" style={{ left: `${(i * 37) % 96}%`, '--s': `${10 + ((i * 13) % 26)}px`, animationDelay: `${-i * 0.7}s`, animationDuration: `${4 + (i % 4)}s` }} />
          ))}
          <i className="bn-dots" />
          <i className="bn-speed" />
          <span className="bn-jp">ホシノ モモ</span>
          <span className="bn-kanji">伝説</span>
          <span className="bn-sfx a">ドン!!</span>
          <span className="bn-sfx b">ポンッ</span>
          <span className="bn-glitch">
            {['base', 'r', 'c'].map((l) => <img key={l} className={l} src="/cards/momo-pop.webp" alt="" />)}
          </span>
          <i className="bn-shine" />
        </div>
      )}
      <div className="bn-body">{children}</div>
    </div>
  )
}
