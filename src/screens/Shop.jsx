import { useEffect, useMemo, useState } from 'react'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../auth/AuthProvider.jsx'
import { byId } from '../game/cards.js'
import { GACHA_COST, RARITY, RARITY_ORDER, buyCard, explain, fetchCatalog, fetchOwned, pullGacha } from '../lib/api.js'

const fmt = (n) => Number(n).toLocaleString('id-ID')
const Money = ({ currency, value }) => <span className="money"><i className={currency === 'gem' ? 'gem' : 'coin'} />{fmt(value)}</span>
const toMap = (rows) => Object.fromEntries((rows || []).map((r) => [r.card_id, r.qty]))

export default function Shop({ onBack }) {
  const { profile, setWallet } = useAuth()
  const [tab, setTab] = useState('gacha')
  const [catalog, setCatalog] = useState([])
  const [owned, setOwned] = useState({})
  const [loadError, setLoadError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState({ type: '', text: '' })
  const [result, setResult] = useState(null) // { cards: [{ id, fresh }] }
  const [confirm, setConfirm] = useState(null) // { card, currency }

  useEffect(() => {
    let alive = true
    Promise.all([fetchCatalog(), fetchOwned()]).then(([c, o]) => {
      if (!alive) return
      if (c.error || o.error) return setLoadError(true)
      setCatalog(c.data.filter((row) => byId[row.id])) // hanya kartu yang perilakunya ada di kode game
      setOwned(toMap(o.data))
    })
    return () => { alive = false }
  }, [])

  const refreshOwned = async () => {
    const { data } = await fetchOwned()
    if (data) setOwned(toMap(data))
  }

  // Peluang gacha dihitung dari bobot di database, jadi selalu sama dengan yang berlaku
  const odds = useMemo(() => {
    const total = catalog.reduce((s, c) => s + c.gacha_weight, 0)
    return RARITY_ORDER.map((r) => ({
      rarity: r,
      pct: total ? (catalog.filter((c) => c.rarity === r).reduce((s, c) => s + c.gacha_weight, 0) / total) * 100 : 0,
    }))
  }, [catalog])

  const shelf = useMemo(
    () => [...catalog].sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.cost - b.cost),
    [catalog],
  )

  const pull = async (count, currency) => {
    if (busy) return
    setBusy(true)
    setNotice({ type: '', text: '' })
    const { data, error } = await pullGacha(count, currency)
    setBusy(false)
    if (error) return setNotice({ type: 'error', text: explain(error) })
    setWallet(data)
    const seen = new Set(Object.keys(owned))
    setResult({ cards: data.cards.map((id) => { const fresh = !seen.has(id); seen.add(id); return { id, fresh } }) })
    refreshOwned()
  }

  const buy = async () => {
    const { card, currency } = confirm
    setConfirm(null)
    setBusy(true)
    const { data, error } = await buyCard(card.id, currency)
    setBusy(false)
    if (error) return setNotice({ type: 'error', text: explain(error) })
    setWallet(data)
    setNotice({ type: 'ok', text: `${card.name} masuk koleksimu.` })
    refreshOwned()
  }

  const canPay = (currency, price) => (currency === 'gem' ? profile.gems : profile.coins) >= price

  return (
    <div className="collection shop">
      <header className="hud">
        <button className="icon-btn" aria-label="Kembali ke lobby" onClick={onBack}><Icon name="back" /></button>
        <h1>Shop</h1>
        <span className="bal"><Money currency="coin" value={profile.coins} /><Money currency="gem" value={profile.gems} /></span>
      </header>

      <div className="shop-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'gacha'} className={tab === 'gacha' ? 'on' : ''} onClick={() => setTab('gacha')}>Gacha</button>
        <button role="tab" aria-selected={tab === 'buy'} className={tab === 'buy' ? 'on' : ''} onClick={() => setTab('buy')}>Beli kartu</button>
      </div>

      {notice.text && <p className={`auth-msg ${notice.type}`} role="status">{notice.text}</p>}
      {loadError && <p className="auth-msg error">Katalog kartu tidak bisa dimuat. Coba buka ulang halaman ini.</p>}

      {tab === 'gacha' ? (
        <section className="gacha">
          <ul className="odds">
            {odds.map(({ rarity, pct }) => (
              <li key={rarity} style={{ '--c': RARITY[rarity].color }}><b>{RARITY[rarity].label}</b><span>{pct.toFixed(1)}%</span></li>
            ))}
          </ul>
          <div className="pull-buttons">
            {[['gem', 1], ['gem', 10], ['coin', 1], ['coin', 10]].map(([currency, count]) => (
              <button key={`${currency}${count}`} disabled={busy || !catalog.length || !canPay(currency, GACHA_COST[currency][count])} onClick={() => pull(count, currency)}>
                <b>Tarik {count}x</b>
                <Money currency={currency} value={GACHA_COST[currency][count]} />
              </button>
            ))}
          </div>
          <small>Tarikan ke-10 pada paket 10x dijamin minimal Rare. Kartu ganda menambah jumlah salinan.</small>
        </section>
      ) : (
        <div className="grid">
          {shelf.map((c) => (
            <div className="shop-item" key={c.id}>
              <Card card={{ uid: `shop-${c.id}`, id: c.id, bonus: 0 }} tabIndex={-1} />
              <em className="rar" style={{ '--c': RARITY[c.rarity].color }}>{RARITY[c.rarity].label}{owned[c.id] ? ` · punya ×${owned[c.id]}` : ''}</em>
              <div className="prices">
                {c.coin_price && <button disabled={busy || !canPay('coin', c.coin_price)} onClick={() => setConfirm({ card: c, currency: 'coin' })}><Money currency="coin" value={c.coin_price} /></button>}
                {c.gem_price && <button disabled={busy || !canPay('gem', c.gem_price)} onClick={() => setConfirm({ card: c, currency: 'gem' })}><Money currency="gem" value={c.gem_price} /></button>}
              </div>
            </div>
          ))}
        </div>
      )}

      {confirm && (
        <div className="modal" onClick={() => setConfirm(null)}>
          <div className="modal-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>Beli kartu?</h2>
            <p><b>{confirm.card.name}</b> seharga <Money currency={confirm.currency} value={confirm.currency === 'gem' ? confirm.card.gem_price : confirm.card.coin_price} /></p>
            <div className="confirm-actions">
              <button className="close" onClick={() => setConfirm(null)}>Batal</button>
              <button className="close ok" autoFocus onClick={buy}>Beli</button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className="modal" onClick={() => setResult(null)}>
          <div className="modal-box wide" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>Kamu mendapat</h2>
            <div className={`pulls n${result.cards.length}`}>
              {result.cards.map(({ id, fresh }, i) => (
                <div key={i} className="pulled" style={{ '--c': RARITY[catalog.find((c) => c.id === id)?.rarity]?.color, animationDelay: `${i * 0.12}s` }}>
                  {fresh && <em className="new">NEW</em>}
                  <Card card={{ uid: `pull-${i}`, id, bonus: 0 }} tabIndex={-1} />
                  <small>{byId[id].name}</small>
                </div>
              ))}
            </div>
            <button className="close" autoFocus onClick={() => setResult(null)}>OK</button>
          </div>
        </div>
      )}
    </div>
  )
}
