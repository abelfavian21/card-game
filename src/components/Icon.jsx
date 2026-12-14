// Ikon vektor sederhana
const PATHS = {
  back: <path d="M15 5l-7 7 7 7" />,
  shop: <><path d="M3 4h2l2.5 11h10L20 7H6" /><circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></>,
  cards: <><rect x="4" y="6" width="11" height="15" rx="2" /><path d="M9 3h9a2 2 0 0 1 2 2v12" /></>,
  event: <><path d="M4 10v4h3l8 5V5l-8 5z" /><path d="M18 9a4 4 0 0 1 0 6" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></>,
  swords: <path d="M4 4l11 11m-2 3 6-6m-3 3 4 5M20 4 9 15m2 3-6-6m3 3-4 5" />,
  rank: <path d="M5 8l7-5 7 5M5 13l7-5 7 5M5 18l7-5 7 5" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
}

export default function Icon({ name, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}
