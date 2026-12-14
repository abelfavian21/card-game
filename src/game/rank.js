// 7 kubus = 1 rank, 10 rank = 1 tier
export const TIERS = [
  ['Perunggu', '#d08b5b'], ['Perak', '#cfd8e3'], ['Emas', '#ffd54a'], ['Platinum', '#7ee8d8'], ['Berlian', '#7ab8ff'],
  ['Mistik', '#c58bff'], ['Legenda', '#ff8a5b'], ['Kosmik', '#ff6ad5'], ['Dewa', '#ff4d4d'], ['Abadi', '#ffffff'],
]

export function rankOf(cubes = 0) {
  const rank = Math.min(100, Math.floor(cubes / 7) + 1)
  const i = Math.min(TIERS.length - 1, Math.floor((rank - 1) / 10))
  return { rank, index: i, tier: TIERS[i][0], color: TIERS[i][1], progress: rank === 100 ? 7 : cubes % 7 }
}

export const stakeOf = (snaps, turn) => Math.min(8, 2 ** (snaps + (turn >= 6 ? 1 : 0)))
