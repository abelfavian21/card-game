// Tambah kartu di sini. Aset: taruh gambar di public/cards/ lalu isi image: '/cards/nama.png'
// onReveal(state, ctx) -> state baru. ctx = { player, loc, uid }
import { addBonus, shoot, flood, mimic, soak, release, summon } from './helpers.js'

export const CARDS = [
  { id: 'noa', name: 'Noa', cost: 5, power: 5, image: '/cards/noa-bg.jpg', popout: '/cards/noa-pop.webp', fx: 'water',
    text: 'Saat dibuka: semua kartumu di lokasi ini (termasuk Noa) +5 poin.', onReveal: (s, c) => flood(s, c, 5) },
  { id: 'supreme', name: 'Supreme', cost: 3, power: 5, image: '/cards/supreme-bg.jpg', popout: '/cards/supreme-pop.webp', fx: 'shine',
    text: 'Saat dibuka: pilih 1 kartu di tanganmu, ubah jadi tiruan kartu berpoin terbesar di dek musuh.', onReveal: (s, c) => mimic(s, c) },
  { id: 'lycros', name: 'DR.Lycros', cost: 2, power: 3, image: '/cards/lycros.jpg', fx: 'lycros', hunter: true,
    text: 'Saat dibuka: jika lawan menaruh kartu di lokasi ini pada giliran yang sama, salah satunya dihancurkan.' },
  { id: 'astrid', name: 'Astrid', cost: 1, power: 2, image: '/cards/astrid.jpg', fx: 'venom',
    text: 'Saat dibuka: lokasi ini tergenang cairan hijau sampai game selesai. Kartumu yang dimainkan di sini sesudahnya +2.', onReveal: (s, c) => soak(s, c) },
  { id: 'owl', name: 'Owl', cost: 1, power: 2, image: '/cards/owl.jpg', fx: 'owl',
    text: 'Saat dibuka: lepaskan 3 burung hantu, skormu di ketiga lokasi +3.', onReveal: (s, c) => release(s, c, 3) },
  { id: 'momo', name: 'Hoshino Momo', kana: 'ホシノ モモ', cost: 3, power: 5, image: '/cards/momo-bg.jpg', popout: '/cards/momo-pop.webp', fx: 'comic',
    text: 'Saat dibuka: munculkan klon (7 poin) di salah satu lokasimu secara acak.', onReveal: (s, c) => summon(s, c, 2) },
  { id: 'skulltron', name: 'Skulltron', cost: 1, power: 2, image: '/cards/skulltron.jpg', fx: 'skull' },
  { id: 'robocop', name: 'Robocop', cost: 2, power: 4, image: '/cards/robocop.jpg', fx: 'gun',
    text: 'Saat dibuka: skor lawan di lokasi ini -3.', onReveal: (s, c) => shoot(s, c, 3) },
  { id: 'dagon', name: 'Dagon Primus', cost: 6, power: 10, image: '/cards/dagon.jpg', fx: 'quake', evolveWhenFull: true,
    text: 'Jika sisimu di lokasi ini penuh (4 kartu), poinnya jadi 2x lipat.' },
  { id: 'nero', name: 'Nero Salvatore', cost: 4, power: 6, image: '/cards/nero.jpg', fx: 'slash',
    text: 'Saat dibuka: +2 untuk dirinya', onReveal: (s, c) => addBonus(s, c, (x) => x.uid === c.uid, 2) },
  { id: 'anoman', name: 'Anoman', cost: 6, power: 10, image: '/cards/anoman.jpg', popout: '/cards/anoman-pop.webp', fx: 'wayang', aksara: 'ꦲꦤꦺꦴꦩꦤ꧀', soloPower: 40,
    text: 'Jika Anoman satu-satunya kartumu di lokasi ini, poinnya jadi 40 dan lokasi menjadi Alengka yang membara. Jika ada kartu lain di sisimu, kekuatan ini mati.' },
  { id: 'c1', name: 'Prajurit', cost: 1, power: 2 },
  { id: 'c2', name: 'Pemanah', cost: 1, power: 1, text: 'Saat dibuka: +1 untuk dirinya', 
    onReveal: (s, c) => addBonus(s, c, (x) => x.uid === c.uid, 1) },
  { id: 'c3', name: 'Penjaga', cost: 2, power: 3 },
  { id: 'c4', name: 'Tabib', cost: 2, power: 1, text: 'Saat dibuka: kartu temanmu di sini +1',
    onReveal: (s, c) => addBonus(s, c, (x) => x.uid !== c.uid, 1) },
  { id: 'c5', name: 'Ksatria', cost: 3, power: 5 },
  { id: 'c6', name: 'Panglima', cost: 3, power: 2, text: 'Saat dibuka: kartu temanmu di sini +2',
    onReveal: (s, c) => addBonus(s, c, (x) => x.uid !== c.uid, 2) },
  { id: 'c7', name: 'Raksasa', cost: 4, power: 7 },
  { id: 'c8', name: 'Naga', cost: 5, power: 9 },
  { id: 'c9', name: 'Raja', cost: 6, power: 12 },
]

export const byId = Object.fromEntries(CARDS.map((c) => [c.id, c]))
