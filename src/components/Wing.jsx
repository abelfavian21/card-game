// Satu sayap putih; sayap kiri = dicerminkan lewat CSS
export default function Wing({ side }) {
  return (
    <svg className={`wing ${side}`} viewBox="0 0 100 70" aria-hidden="true">
      <path fill="#fff" stroke="#b9a58c" strokeWidth="1.5" d="M2 40 C20 8 60 0 98 4 C90 12 84 14 76 16 C86 18 88 20 86 24 C76 26 70 26 64 27 C74 30 74 33 71 36 C62 37 56 36 50 37 C57 41 56 45 52 47 C36 50 16 50 2 40 Z" />
    </svg>
  )
}
