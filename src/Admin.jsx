import { useCallback, useEffect, useState } from 'react'
import './Admin.css'
import { apiFetch } from './api.js'
import Logo from './Logo.jsx'
import AdminPrices from './AdminPrices.jsx'

const statusList = ['New', 'Contacted', 'Quotation Sent', 'Confirmed', 'Completed', 'Closed']

async function readJson(response) {
  const isJson = (response.headers.get('content-type') || '').includes('application/json')
  const body = isJson ? await response.json().catch(() => ({})) : {}
  if (!response.ok) throw new Error(body.error || 'The request could not be completed.')
  // A non-JSON success usually means the request hit the static site instead of the API.
  if (!isJson) throw new Error('The admin service could not be reached. Check that VITE_API_BASE_URL points to the API and rebuild the site.')
  return body
}

export default function Admin() {
  const [username, setUsername] = useState('abellangat799@gmail.com')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [loginCodeSent, setLoginCodeSent] = useState(false)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginMessage, setLoginMessage] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [passwordCode, setPasswordCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordPanelOpen, setPasswordPanelOpen] = useState(false)
  const [passwordCodeSent, setPasswordCodeSent] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [csrf, setCsrf] = useState('')
  const [isAuthenticated, setAuthenticated] = useState(false)
  const [configured, setConfigured] = useState(true)
  const [loginCodeRequired, setLoginCodeRequired] = useState(true)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [leads, setLeads] = useState([])
  const [drafts, setDrafts] = useState({})
  const [filter, setFilter] = useState('All enquiries')
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [saving, setSaving] = useState(null)
  const [view, setView] = useState('enquiries')

  const fetchLeads = useCallback(async (nextPage = 1, selectedFilter = 'All enquiries', append = false) => {
    setBusy(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(nextPage) })
      if (selectedFilter !== 'All enquiries') params.set('status', selectedFilter)
      const response = await apiFetch(`/api/admin/inquiries?${params}`)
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
    apiFetch('/api/admin/session')
      .then(readJson)
      .then((result) => {
        if (!mounted) return
        setConfigured(result.configured !== false)
        setLoginCodeRequired(result.login_code_required !== false)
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
    setLoginMessage('')
    try {
      if (!loginCodeSent) {
        const response = await apiFetch('/api/admin/login', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        })
        const result = await readJson(response)
        setPassword('')
        if (result.authenticated) {
          setCsrf(result.csrf_token)
          setAuthenticated(true)
          await fetchLeads(1, 'All enquiries')
          return
        }
        setLoginCodeSent(true)
        setLoginEmail(result.email)
        setLoginMessage(`A sign-in code was sent to ${result.email}. It expires in 10 minutes.`)
      } else {
        const response = await apiFetch('/api/admin/login/verify', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, code: otp }),
        })
        const result = await readJson(response)
        setCsrf(result.csrf_token)
        setAuthenticated(true)
        setOtp('')
        setLoginCodeSent(false)
        setLoginMessage('')
        await fetchLeads(1, 'All enquiries')
      }
    } catch (requestError) { setError(requestError.message) }
    finally { setBusy(false) }
  }

  async function signOut() {
    setBusy(true)
    try {
      await apiFetch('/api/admin/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrf } })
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
      const response = await apiFetch(`/api/admin/inquiries/${lead.id}`, {
        method: 'PATCH',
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
      const response = await apiFetch('/api/admin/inquiries.csv')
      if (!response.ok) throw new Error('CSV export could not be downloaded.')
      const url = URL.createObjectURL(await response.blob())
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'infinity-inquiries.csv'
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (requestError) { setError(requestError.message) }
  }

  async function requestPasswordCode(event) {
    event.preventDefault()
    setPasswordBusy(true)
    setPasswordError('')
    setPasswordMessage('')
    try {
      const response = await apiFetch('/api/admin/password-change/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({ current_password: currentPassword }),
      })
      const result = await readJson(response)
      setPasswordCodeSent(true)
      setPasswordMessage(`A verification code was sent to ${result.email}. It expires in 10 minutes.`)
    } catch (requestError) { setPasswordError(requestError.message) }
    finally { setPasswordBusy(false) }
  }

  async function changePassword(event) {
    event.preventDefault()
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.')
      return
    }
    setPasswordBusy(true)
    setPasswordError('')
    setPasswordMessage('')
    try {
      const response = await apiFetch('/api/admin/password-change/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({ code: passwordCode, new_password: newPassword }),
      })
      const result = await readJson(response)
      setCsrf(result.csrf_token)
      setCurrentPassword('')
      setPasswordCode('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordCodeSent(false)
      setPasswordMessage('Your password has been changed.')
    } catch (requestError) { setPasswordError(requestError.message) }
    finally { setPasswordBusy(false) }
  }

  const setDraft = (leadId, key, value) => setDrafts((current) => ({
    ...current,
    [leadId]: { ...(current[leadId] || {}), [key]: value },
  }))

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="admin-brand" href="/" aria-label="Infinity Tours and Travel Agency home"><Logo tone="light" /></a>{isAuthenticated && <div className="admin-account-actions"><button className="admin-logout" onClick={() => { setPasswordPanelOpen((open) => !open); setPasswordCodeSent(false); setPasswordError(''); setPasswordMessage('') }} aria-expanded={passwordPanelOpen}>Change password</button><button className="admin-logout" onClick={signOut} disabled={busy}>Sign out</button></div>}</header>
    {!isAuthenticated ? <section className="admin-login">
      <span className="admin-eyebrow">STAFF ACCESS</span><h1>Lead dashboard</h1>
      {!configured ? <div className="admin-alert" role="alert">Staff access hasn’t been configured on the server. Set INFINITY_ADMIN_USERNAME, INFINITY_ADMIN_EMAIL and INFINITY_ADMIN_INITIAL_PASSWORD in the API’s environment settings.</div> : <>
        <p>{loginCodeSent ? `Enter the six-digit code sent to ${loginEmail}.` : loginCodeRequired ? 'Enter your admin email and password. We’ll email you a one-time sign-in code.' : 'Enter your admin email and password.'}</p>
        <form onSubmit={signIn}>
          <label>Admin email<input name="username" type="email" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required readOnly={loginCodeSent} /></label>
          {!loginCodeSent ? <label>Password<input name="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label> : <label>Email verification code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" value={otp} onChange={(event) => setOtp(event.target.value)} required /></label>}
          <button className="admin-primary" disabled={busy}>{busy ? (loginCodeSent ? 'Verifying…' : loginCodeRequired ? 'Sending code…' : 'Signing in…') : loginCodeSent ? 'Verify and sign in' : loginCodeRequired ? 'Email me a sign-in code' : 'Sign in'}</button>
          {loginCodeSent && <button type="button" className="password-resend" onClick={() => { setLoginCodeSent(false); setOtp(''); setLoginMessage(''); setError('') }}>Back to password</button>}
        </form>
      </>}
      {loginMessage && <p className="password-message" role="status">{loginMessage}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}
      <a className="admin-home-link" href="/">← Back to the public website</a>
    </section> : <section className="admin-dashboard">
      {passwordPanelOpen && <section className="password-change-panel" aria-labelledby="password-change-title"><div className="password-change-heading"><div><span className="admin-eyebrow">ACCOUNT SECURITY</span><h2 id="password-change-title">Change password</h2></div><button type="button" className="password-panel-close" onClick={() => setPasswordPanelOpen(false)} aria-label="Close password change">×</button></div>
        {!passwordCodeSent ? <form onSubmit={requestPasswordCode}><p>Confirm your current password. We’ll email a one-time code to your admin email address.</p><label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required/></label><button className="admin-primary" disabled={passwordBusy}>{passwordBusy ? 'Sending code…' : 'Send email code'}</button></form> : <form onSubmit={changePassword}><p>Enter the six-digit code from your email and choose a new password.</p><label>Email verification code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength="6" value={passwordCode} onChange={(event) => setPasswordCode(event.target.value)} required/></label><label>New password<input type="password" autoComplete="new-password" minLength="12" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required/><small>Use at least 12 characters, including a letter and a number.</small></label><label>Confirm new password<input type="password" autoComplete="new-password" minLength="12" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required/></label><div className="password-change-actions"><button className="admin-primary" disabled={passwordBusy}>{passwordBusy ? 'Changing password…' : 'Change password'}</button><button className="password-resend" type="button" disabled={passwordBusy} onClick={() => { setPasswordCodeSent(false); setPasswordCode(''); setPasswordError(''); setPasswordMessage('') }}>Send another code</button></div></form>}
        {passwordMessage && <p className="password-message" role="status">{passwordMessage}</p>}{passwordError && <p className="admin-error" role="alert">{passwordError}</p>}
      </section>}
      <div className="admin-views"><button type="button" aria-pressed={view === 'enquiries'} onClick={() => setView('enquiries')}>Enquiries</button><button type="button" aria-pressed={view === 'prices'} onClick={() => setView('prices')}>Prices</button></div>
      {view === 'prices' ? <AdminPrices csrf={csrf} /> : <>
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
      </>}
    </section>}
  </main>
}
