import { useCallback, useEffect, useState } from 'react'
import './Admin.css'
import './AdminDashboard.css'
import { apiFetch } from './api.js'
import Logo from './Logo.jsx'
import AdminEnquiries from './AdminEnquiries.jsx'
import AdminOverview from './AdminOverview.jsx'
import AdminPrices from './AdminPrices.jsx'
import AdminReviews from './AdminReviews.jsx'
import { getJson, readJson, sessionEndedMessage } from './adminApi.js'

const views = [['overview', 'Overview'], ['enquiries', 'Enquiries'], ['reviews', 'Reviews'], ['prices', 'Prices']]

// The address keeps the open view, for example /admin#enquiries/12, so a refresh or the back button returns to it.
function readPlace() {
  const [view, id] = window.location.hash.slice(1).split('/')
  return { view: views.some(([key]) => key === view) ? view : 'overview', id: Number(id) || null, filter: 'All enquiries' }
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
  const [place, setPlace] = useState(readPlace)

  const go = useCallback((view, id = null, filter = 'All enquiries') => {
    window.history.pushState(null, '', `#${view}${id ? `/${id}` : ''}`)
    setPlace({ view, id, filter })
    window.scrollTo(0, 0)
  }, [])

  const handleError = useCallback((requestError) => {
    if (requestError.message !== sessionEndedMessage) return
    setAuthenticated(false)
    setError('Your session has ended. Sign in again to continue.')
  }, [])

  useEffect(() => {
    const restore = () => setPlace((current) => ({ ...readPlace(), filter: current.filter }))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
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
        if (result.authenticated) setCsrf(result.csrf_token || '')
      })
      .catch((requestError) => { if (mounted) setError(requestError.message) })
      .finally(() => { if (mounted) setBusy(false) })
    return () => { mounted = false }
  }, [])

  // Some browsers block the sign-in cookie when the API is on another domain, so check that it was kept.
  async function openDashboard() {
    const current = await getJson('/api/admin/session')
    if (!current.authenticated) throw new Error('Your details were accepted, but you were not kept signed in. Allow cookies for this site or try another browser. If it continues, check SECRET_KEY and COOKIE_SECURE on the API service.')
    setCsrf(current.csrf_token)
    setAuthenticated(true)
  }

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
          await openDashboard()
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
        await readJson(response)
        setOtp('')
        setLoginCodeSent(false)
        setLoginMessage('')
        await openDashboard()
      }
    } catch (requestError) { setError(requestError.message) }
    finally { setBusy(false) }
  }

  async function signOut() {
    setBusy(true)
    try {
      await readJson(await apiFetch('/api/admin/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrf } }))
      setAuthenticated(false)
      setCsrf('')
    } catch { setError('Could not close the staff session. Please refresh the page.') }
    finally { setBusy(false) }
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

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="admin-brand" href="/" aria-label="Infinity Tours and Travel Agency home"><Logo tone="light" /></a>{isAuthenticated && <div className="admin-account-actions"><button className="admin-logout" onClick={() => { setPasswordPanelOpen((open) => !open); setPasswordCodeSent(false); setPasswordError(''); setPasswordMessage('') }} aria-expanded={passwordPanelOpen}>Change password</button><button className="admin-logout" onClick={signOut} disabled={busy}>Sign out</button></div>}</header>
    {!isAuthenticated ? <section className="admin-login">
      <span className="admin-eyebrow">STAFF ACCESS</span><h1>Staff dashboard</h1>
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
      <nav className="admin-views" aria-label="Dashboard">{views.map(([key, label]) => <button type="button" key={key} aria-pressed={place.view === key} onClick={() => go(key)}>{label}</button>)}</nav>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {place.view === 'prices' ? <AdminPrices csrf={csrf} />
        : place.view === 'reviews' ? <AdminReviews csrf={csrf} onOpenEnquiry={(id) => go('enquiries', id)} onError={handleError} />
        : place.view === 'enquiries' ? <AdminEnquiries key={place.filter} csrf={csrf} initialFilter={place.filter} selectedId={place.id} onSelect={(id) => go('enquiries', id, place.filter)} onError={handleError} />
          : <AdminOverview onOpen={(id) => go('enquiries', id)} onList={(filter) => go('enquiries', null, filter)} onReviews={() => go('reviews')} onError={handleError} />}
    </section>}
  </main>
}
