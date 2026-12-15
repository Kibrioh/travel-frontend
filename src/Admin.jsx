import { useCallback, useEffect, useState } from 'react'
import './Admin.css'

const statusList = ['New', 'Contacted', 'Quotation Sent', 'Confirmed', 'Completed', 'Closed']

async function readJson(response) {
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || 'The request could not be completed.')
  return body
}

export default function Admin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [csrf, setCsrf] = useState('')
  const [isAuthenticated, setAuthenticated] = useState(false)
  const [configured, setConfigured] = useState(true)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [leads, setLeads] = useState([])
  const [drafts, setDrafts] = useState({})
  const [filter, setFilter] = useState('All enquiries')
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [saving, setSaving] = useState(null)

  const fetchLeads = useCallback(async (nextPage = 1, selectedFilter = 'All enquiries', append = false) => {
    setBusy(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(nextPage) })
      if (selectedFilter !== 'All enquiries') params.set('status', selectedFilter)
      const response = await fetch(`/api/admin/inquiries?${params}`, { credentials: 'same-origin' })
      const result = await readJson(response)
      setLeads((current) => append ? [...current, ...result.inquiries] : result.inquiries)
      setTotal(result.total)
      setPage(result.page)
      setDrafts((current) => {
        const updated = { ...current }
        for (const lead of result.inquiries) updated[lead.id] = { status: lead.status, assigned_to: lead.assigned_to || '' }
        return updated
      })
    } catch (requestError) {
      setError(requestError.message)
      if (requestError.message === 'Sign in to continue.') setAuthenticated(false)
    } finally { setBusy(false) }
  }, [])

  useEffect(() => {
    let mounted = true
    fetch('/api/admin/session', { credentials: 'same-origin' })
      .then(readJson)
      .then((result) => {
        if (!mounted) return
        setConfigured(result.configured)
        setAuthenticated(result.authenticated)
        if (result.authenticated) {
          setCsrf(result.csrf_token || '')
          void fetchLeads(1, 'All enquiries')
        }
      })
      .catch((requestError) => { if (mounted) setError(requestError.message) })
      .finally(() => { if (mounted) setBusy(false) })
    return () => { mounted = false }
  }, [fetchLeads])

  async function signIn(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, otp }),
      })
      const result = await readJson(response)
      setCsrf(result.csrf_token)
      setAuthenticated(true)
      setPassword('')
      setOtp('')
      await fetchLeads(1, 'All enquiries')
    } catch (requestError) { setError(requestError.message) }
    finally { setBusy(false) }
  }

  async function signOut() {
    setBusy(true)
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': csrf } })
      setAuthenticated(false)
      setCsrf('')
      setLeads([])
    } catch { setError('Could not close the staff session. Please refresh the page.') }
    finally { setBusy(false) }
  }

  async function saveLead(lead) {
    setSaving(lead.id)
    setError('')
    try {
      const response = await fetch(`/api/admin/inquiries/${lead.id}`, {
        method: 'PATCH', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(drafts[lead.id] || { status: lead.status, assigned_to: lead.assigned_to || '' }),
      })
      await readJson(response)
      await fetchLeads(page, filter)
    } catch (requestError) { setError(requestError.message) }
    finally { setSaving(null) }
  }

  async function downloadCsv() {
    setError('')
    try {
      const response = await fetch('/api/admin/inquiries.csv', { credentials: 'same-origin' })
      if (!response.ok) throw new Error('CSV export could not be downloaded.')
      const url = URL.createObjectURL(await response.blob())
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'infinity-inquiries.csv'
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (requestError) { setError(requestError.message) }
  }

  const setDraft = (leadId, key, value) => setDrafts((current) => ({
    ...current,
    [leadId]: { ...(current[leadId] || {}), [key]: value },
  }))

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="admin-brand" href="/">∞ <span>INFINITY <small>TRAVEL DESK</small></span></a>{isAuthenticated && <button className="admin-logout" onClick={signOut} disabled={busy}>Sign out</button>}</header>
    {!isAuthenticated ? <section className="admin-login">
      <span className="admin-eyebrow">STAFF ACCESS</span><h1>Lead dashboard</h1>
      {!configured ? <div className="admin-alert" role="alert">Staff access hasn’t been configured on the server. Set a username, password hash, and authenticator secret in deployment settings.</div> : <>
        <p>Sign in with the credentials and current authenticator code configured for your staff account.</p>
        <form onSubmit={signIn}>
          <label>Username<input name="username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <label>Authenticator code<input name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" value={otp} onChange={(event) => setOtp(event.target.value)} required /></label>
          <button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'}</button>
        </form>
      </>}
      {error && <p className="admin-error" role="alert">{error}</p>}
      <a className="admin-home-link" href="/">← Back to the public website</a>
    </section> : <section className="admin-dashboard">
      <div className="admin-heading"><div><span className="admin-eyebrow">INQUIRY MANAGEMENT</span><h1>Travel enquiries</h1><p>Review incoming trip requests, assign a team member and track each follow-up.</p></div><button className="admin-export" onClick={downloadCsv}>Export CSV ↓</button></div>
      <div className="admin-toolbar"><div className="admin-filters" aria-label="Filter enquiries">{['All enquiries', ...statusList].map((status) => <button key={status} className={filter === status ? 'active' : ''} onClick={() => { setFilter(status); void fetchLeads(1, status) }}>{status}</button>)}</div><span>{total} {total === 1 ? 'enquiry' : 'enquiries'}</span></div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {busy && leads.length === 0 ? <div className="admin-empty">Loading enquiries…</div> : leads.length === 0 ? <div className="admin-empty">No enquiries in this view yet.</div> : <div className="lead-list">{leads.map((lead) => <article className="lead-card" key={lead.id}>
        <div className="lead-card-head"><div><span className="lead-id">ENQUIRY #{lead.id} · {new Date(lead.created_at).toLocaleString()}</span><h2>{lead.name}</h2></div><span className={`lead-status status-${(lead.status || 'New').toLowerCase().replaceAll(' ', '-')}`}>{lead.status}</span></div>
        <div className="lead-facts"><a href={`mailto:${encodeURIComponent(lead.email)}`}>{lead.email}</a><a href={`tel:${lead.phone.replace(/[^+\d]/g, '')}`}>{lead.phone}</a><span>{lead.destination}</span><span>{lead.travel_date || 'Flexible dates'} · {lead.travellers || 'Traveller count not set'}</span></div>
        {lead.notes && <p className="lead-notes">{lead.notes}</p>}
        <div className="lead-edit"><label>Status<select value={drafts[lead.id]?.status || lead.status} onChange={(event) => setDraft(lead.id, 'status', event.target.value)}>{statusList.map((status) => <option key={status}>{status}</option>)}</select></label><label>Assigned to<input maxLength="120" placeholder="Team member" value={drafts[lead.id]?.assigned_to ?? lead.assigned_to ?? ''} onChange={(event) => setDraft(lead.id, 'assigned_to', event.target.value)} /></label><button onClick={() => saveLead(lead)} disabled={saving === lead.id}>{saving === lead.id ? 'Saving…' : 'Save changes'}</button></div>
      </article>)}</div>}
      {leads.length < total && <button className="admin-load-more" disabled={busy} onClick={() => void fetchLeads(page + 1, filter, true)}>Load more enquiries</button>}
      <p className="admin-privacy">Enquiries contain personal contact details. Export only when needed and store exports securely.</p>
    </section>}
  </main>
}
