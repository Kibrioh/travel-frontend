import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from './api.js'
import { formatDay, getJson, repeatWhileVisible, statusClass, statusList, timeSince } from './adminApi.js'
import AdminEnquiry from './AdminEnquiry.jsx'

const filters = ['All enquiries', 'Follow-ups due', ...statusList]

function listPath(filter, search, page = 1) {
  const params = new URLSearchParams({ page: String(page) })
  if (filter === 'Follow-ups due') params.set('due', 'yes')
  else if (filter !== 'All enquiries') params.set('status', filter)
  if (search) params.set('q', search)
  return `/api/admin/inquiries?${params}`
}

export default function AdminEnquiries({ csrf, initialFilter, selectedId, onSelect, onError }) {
  const [filter, setFilter] = useState(initialFilter)
  const [typed, setTyped] = useState('')
  const [search, setSearch] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)

  const fail = useCallback((requestError) => { setError(requestError.message); onError(requestError) }, [onError])

  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), 350)
    return () => clearTimeout(timer)
  }, [typed])

  useEffect(() => {
    let active = true
    const stop = repeatWhileVisible(() => getJson(listPath(filter, search)).then((fresh) => {
      if (!active) return
      setError('')
      // A refresh updates the first page and keeps any older pages already loaded.
      setResult((current) => {
        if (!current || current.filter !== filter || current.search !== search) return { ...fresh, filter, search }
        const ids = new Set(fresh.inquiries.map((lead) => lead.id))
        const older = current.page > 1 ? current.inquiries.slice(fresh.page_size).filter((lead) => !ids.has(lead.id)) : []
        return { ...current, total: fresh.total, inquiries: [...fresh.inquiries, ...older] }
      })
    }).catch((requestError) => { if (active) fail(requestError) }))
    return () => { active = false; stop() }
  }, [filter, search, version, fail])

  async function loadMore() {
    setBusy(true)
    try {
      const next = await getJson(listPath(filter, search, result.page + 1))
      setResult((current) => {
        if (current.filter !== filter || current.search !== search) return current
        const ids = new Set(current.inquiries.map((lead) => lead.id))
        return { ...current, page: next.page, total: next.total, inquiries: [...current.inquiries, ...next.inquiries.filter((lead) => !ids.has(lead.id))] }
      })
    } catch (requestError) { fail(requestError) }
    finally { setBusy(false) }
  }

  async function downloadCsv() {
    setError('')
    try {
      const response = await apiFetch('/api/admin/inquiries.csv')
      if (!response.ok) throw new Error('CSV export could not be downloaded.')
      const url = URL.createObjectURL(await response.blob())
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'infinity-inquiries.csv'
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (requestError) { fail(requestError) }
  }

  const current = result?.filter === filter && result.search === search ? result : null
  const leads = current?.inquiries || []
  const today = new Date().toLocaleDateString('en-CA')

  return <>
    <div className="admin-heading"><div><h1>Enquiries</h1><p>Open an enquiry to reply, set a follow-up or add a note.</p></div><button type="button" className="admin-export" onClick={downloadCsv}>Export CSV ↓</button></div>
    <div className="inbox-tools">
      <input type="search" aria-label="Search enquiries" placeholder="Search name, email, phone, destination or #number" value={typed} onChange={(event) => setTyped(event.target.value)} />
      <div className="admin-filters" role="group" aria-label="Filter enquiries">{filters.map((name) => <button type="button" key={name} className={filter === name ? 'active' : ''} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}</div>
    </div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className={selectedId ? 'inbox has-selection' : 'inbox'}>
      <div className="inbox-list">
        <p className="inbox-count" role="status">{current ? `${current.total} ${current.total === 1 ? 'enquiry' : 'enquiries'}` : error ? '' : 'Loading…'}</p>
        {current && leads.length === 0 && <div className="admin-empty">{search ? 'No enquiries match your search.' : 'No enquiries here yet.'}</div>}
        <ul>{leads.map((lead) => <li key={lead.id}><button type="button" aria-current={lead.id === selectedId || undefined} onClick={() => onSelect(lead.id)}>
          <span className="inbox-row"><strong>{lead.name}</strong><span className={statusClass(lead.status)}>{lead.status}</span></span>
          <span className="inbox-row"><span>{lead.destination}</span><small>{timeSince(lead.created_at)}</small></span>
          {lead.follow_up_on && !['Completed', 'Closed'].includes(lead.status) && <small className={lead.follow_up_on <= today ? 'is-due' : ''}>Follow-up {lead.follow_up_on <= today ? 'due ' : ''}{formatDay(lead.follow_up_on)}</small>}
        </button></li>)}</ul>
        {current && leads.length < current.total && <button type="button" className="admin-load-more" disabled={busy} onClick={loadMore}>{busy ? 'Loading…' : 'Load more'}</button>}
      </div>
      <div className="inbox-detail">{selectedId
        ? <AdminEnquiry key={selectedId} id={selectedId} csrf={csrf} onBack={() => onSelect(null)} onChanged={() => setVersion((number) => number + 1)} onError={onError} />
        : <div className="admin-empty">Choose an enquiry to see the details and reply.</div>}</div>
    </div>
    <p className="admin-privacy">Enquiries contain personal contact details. Export only when needed and store exports securely.</p>
  </>
}
