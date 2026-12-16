import { supabase } from './supabase.js'

// Harga di bawah HANYA untuk tampilan. Yang berlaku adalah harga di fungsi SQL (pull_gacha),
// jadi kalau mengubah harga, ubah di migrasi juga.
export const GACHA_COST = {
  gem: { 1: 100, 10: 900 },
  coin: { 1: 500, 10: 4500 },
}

export const RARITY = {
  common: { label: 'Common', color: '#b8c0cc' },
  rare: { label: 'Rare', color: '#4db8ff' },
  epic: { label: 'Epic', color: '#c86bff' },
  legendary: { label: 'Legendary', color: '#ffd54a' },
}
export const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary']

const MESSAGES = {
  insufficient_funds: 'Saldo tidak cukup.',
  not_for_sale: 'Kartu ini tidak dijual dengan mata uang itu.',
  card_not_found: 'Kartu tidak ditemukan.',
  not_authenticated: 'Sesi habis, silakan masuk lagi.',
  invalid_count: 'Jumlah tarikan tidak valid.',
  invalid_currency: 'Mata uang tidak valid.',
  invalid_slot: 'Slot deck tidak valid.',
  invalid_name: 'Nama deck harus 1–20 karakter.',
  deck_too_big: 'Deck maksimal 12 kartu.',
  duplicate_card: 'Satu kartu hanya boleh sekali dalam deck.',
  card_not_owned: 'Ada kartu yang belum kamu miliki.',
  deck_incomplete: 'Deck harus berisi 12 kartu.',
}

// Ubah error Supabase menjadi kalimat yang bisa dibaca pemain
export function explain(error) {
  if (!error) return ''
  const hit = Object.keys(MESSAGES).find((k) => error.message?.includes(k))
  if (hit) return MESSAGES[hit]
  if (error.message?.toLowerCase().includes('fetch')) return 'Tidak bisa terhubung ke server. Cek koneksi internetmu.'
  return 'Terjadi kesalahan. Coba lagi sebentar.'
}

export const fetchCatalog = () => supabase.from('cards').select('*')
export const fetchOwned = () => supabase.from('user_cards').select('card_id, qty')
export const buyCard = (cardId, currency) => supabase.rpc('buy_card', { p_card_id: cardId, p_currency: currency })
export const pullGacha = (count, currency) => supabase.rpc('pull_gacha', { p_count: count, p_currency: currency })

export const DECK_SIZE = 12
export const fetchDecks = () => supabase.from('decks').select('slot, name, cards').order('slot')
export const fetchActiveSlot = () => supabase.from('profiles').select('active_deck').single()
export const saveDeck = (slot, name, cards) => supabase.rpc('save_deck', { p_slot: slot, p_name: name, p_cards: cards })
export const setActiveDeck = (slot) => supabase.rpc('set_active_deck', { p_slot: slot })

export const fetchRank = () => supabase.from('profiles').select('rank_cubes').single()
export const startRanked = () => supabase.rpc('start_ranked')
export const finishRanked = (matchId, result, stake) => supabase.rpc('finish_ranked', { p_match: matchId, p_result: result, p_stake: stake })
export const fetchPercentile = () => supabase.rpc('rank_percentile')
export const fetchLastRanked = () => supabase.from('ranked_matches').select('delta').not('result', 'is', null).order('created_at', { ascending: false }).limit(1)

// id event: 'momo' | 'anoman'. Tiap event punya fungsi SQL sendiri: pull_event_<id>
export const pullEvent = (id, count) => supabase.rpc(`pull_event_${id}`, { p_count: count })
export const fetchEventPity = (id) => supabase.from('event_pity').select('pulls').eq('event_id', id).maybeSingle()

export const fetchProfileCard = () => supabase.from('profiles').select('banner, avatar, border, rank_cubes, created_at, fav_cards').single()
export const fetchBanners = () => supabase.from('user_banners').select('banner_id')
export const setBanner = (id) => supabase.rpc('set_banner', { p_banner: id })
export const fetchMatchCount = (result) => {
  const q = supabase.from('ranked_matches').select('id', { count: 'exact', head: true })
  return result ? q.eq('result', result) : q
}
export const setFavorites = (cards) => supabase.rpc('set_favorites', { p_cards: cards })
export const setLook = (kind, id) => supabase.rpc('set_look', { p_kind: kind, p_id: id })
