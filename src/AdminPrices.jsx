import { useEffect, useState } from 'react'
import { apiFetch } from './api.js'
import { readResult } from './tripPlan.js'

export default function AdminPrices({ csrf }) {
  const [items, setItems] = useState([])
  const [drafts, setDrafts] = useState({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiFetch('/api/admin/prices').then(readResult).then((result) => { if (active) setItems(result.prices) }).catch((requestError) => { if (active) setError(requestError.message) })
    return () => { active = false }
  }, [])

  const changed = items.filter((item) => drafts[item.key] !== undefined && Number(drafts[item.key]) !== item.amount)
  const edit = (key, value) => { setDrafts((current) => ({ ...current, [key]: value })); setMessage('') }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const response = await apiFetch('/api/admin/prices', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({ prices: Object.fromEntries(changed.map((item) => [item.key, Number(drafts[item.key])])) }),
      })
      const result = await readResult(response)
      setItems(result.prices)
      setDrafts({})
      setMessage('Prices saved. The trip planner and chat assistant use them now.')
    } catch (requestError) { setError(requestError.message) }
    finally { setBusy(false) }
  }

  return <form className="price-editor" onSubmit={save}>
    <div className="admin-heading"><div><span className="admin-eyebrow">TRIP PRICES</span><h1>Prices and margin</h1><p>All amounts are in US dollars. The trip planner and chat assistant both use these prices.</p></div></div>
    {[...new Set(items.map((item) => item.group))].map((group) => <section key={group}><h2>{group}</h2><div>{items.filter((item) => item.group === group).map((item) => <label key={item.key}>
      <span>{item.label}<small>{item.unit}{item.amount !== item.default && ` · starting price ${item.default}`}</small></span>
      <input type="number" min="0" step="0.01" required value={drafts[item.key] ?? item.amount} onChange={(event) => edit(item.key, event.target.value)} />
    </label>)}</div></section>)}
    {error && <p className="admin-error" role="alert">{error}</p>}
    {message && <p className="password-message" role="status">{message}</p>}
    {items.length > 0 && <div className="price-save"><span>{changed.length} {changed.length === 1 ? 'change' : 'changes'} not saved</span><button className="admin-primary" disabled={busy || changed.length === 0}>{busy ? 'Saving…' : 'Save prices'}</button></div>}
  </form>
}
