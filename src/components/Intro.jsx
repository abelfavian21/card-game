// Pembuka: kartu beterbangan masuk ke tumpukan deck
export default function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="pile">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{
            '--x': `${(i % 2 ? 1 : -1) * (30 + (i % 4) * 8)}vw`,
            '--y': `${((i % 5) - 2) * 16}vh`,
            '--r': `${(i % 2 ? 1 : -1) * (90 + i * 12)}deg`,
            '--n': i,
          }} />
        ))}
      </div>
      <b>Menyiapkan deck</b>
    </div>
  )
}
