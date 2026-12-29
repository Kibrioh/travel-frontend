import { useEffect, useState } from 'react'
import { dayFromNow, formatDay, formatTime, getJson, sendJson, statusClass, statusList } from './adminApi.js'
import { emailLink, replyTemplates, whatsappDigits, whatsappLink } from './adminReplies.js'

const activityNames = { note: 'Note', whatsapp: 'WhatsApp reply', email: 'Email reply', call: 'Phone call', update: 'Update' }
const channelNames = { whatsapp: 'WhatsApp message', email: 'email' }

export default function AdminEnquiry({ id, csrf, onBack, onChanged, onError }) {
  const [lead, setLead] = useState(null)
  const [activity, setActivity] = useState([])
  const [template, setTemplate] = useState(null)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(null)
  const [callResult, setCallResult] = useState('')
  const [note, setNote] = useState('')
  const [assigned, setAssigned] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    getJson(`/api/admin/inquiries/${id}`).then((result) => {
      if (!active) return
      setLead(result.inquiry)
      setActivity(result.activity)
      setAssigned(result.inquiry.assigned_to || '')
    }).catch((requestError) => { if (active) { setError(requestError.message); onError(requestError) } })
    return () => { active = false }
  }, [id, onError])

  async function send(path, method, body, done) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await sendJson(`/api/admin/inquiries/${id}${path}`, method, csrf, body)
      setLead(result.inquiry)
      setActivity(result.activity)
      setNotice(done)
      onChanged()
      return true
    } catch (requestError) {
      setError(requestError.message)
      onError(requestError)
      return false
    } finally { setBusy(false) }
  }

  const update = (changes, done) => send('', 'PATCH', changes, done)

  function chooseTemplate(choice) {
    setTemplate(choice.key)
    setSubject(choice.subject)
    setMessage(choice.body(lead))
  }

  async function logReply() {
    const body = pending.kind === 'call' ? callResult.trim() || 'Called the customer.' : pending.body
    if (!await send('/activity', 'POST', { kind: pending.kind, body }, 'Saved to the history.')) return
    if (pending.kind !== 'call') { setMessage(''); setTemplate(null) }
    setPending(null)
    setCallResult('')
  }

  async function addNote(event) {
    event.preventDefault()
    if (await send('/activity', 'POST', { kind: 'note', body: note }, 'Note added.')) setNote('')
  }

  const back = <button type="button" className="enquiry-back" onClick={onBack}>← All enquiries</button>
  if (!lead) return <article className="enquiry">{back}{error ? <p className="admin-error" role="alert">{error}</p> : <p className="dash-quiet">Loading enquiry…</p>}</article>

  const text = message.trim()
  const canWhatsapp = whatsappDigits(lead.phone).length >= 9
  const open = (kind, body) => { setPending({ kind, body }); setNotice('') }

  return <article className="enquiry">
    {back}
    <header className="enquiry-head"><div><span className="lead-id">ENQUIRY #{lead.id} · {formatTime(lead.created_at)}</span><h2>{lead.name}</h2></div><span className={statusClass(lead.status)}>{lead.status}</span></header>
    <dl className="enquiry-facts">
      <div><dt>Destination</dt><dd>{lead.destination}</dd></div>
      <div><dt>Travel date</dt><dd>{lead.travel_date ? formatDay(lead.travel_date) : 'Not decided'}{lead.date_flexible ? ' (flexible)' : ''}</dd></div>
      <div><dt>Travellers</dt><dd>{lead.travellers || 'Not provided'}</dd></div>
      <div><dt>Last contacted</dt><dd>{lead.last_contacted_at ? formatTime(lead.last_contacted_at) : 'Not yet'}</dd></div>
      <div><dt>Email</dt><dd>{lead.email}</dd></div>
      <div><dt>Phone</dt><dd>{lead.phone}</dd></div>
    </dl>
    {lead.notes && <p className="lead-notes">{lead.notes}</p>}
    {error && <p className="admin-error" role="alert">{error}</p>}
    {notice && <p className="password-message" role="status">{notice}</p>}

    <section><h3>Reply</h3>
      <div className="admin-filters" role="group" aria-label="Message templates">{replyTemplates.map((choice) => <button type="button" key={choice.key} className={template === choice.key ? 'active' : ''} aria-pressed={template === choice.key} onClick={() => chooseTemplate(choice)}>{choice.label}</button>)}</div>
      <label className="enquiry-field">Email subject<input maxLength="150" value={subject} placeholder="Used for email only" onChange={(event) => setSubject(event.target.value)} /></label>
      <label className="enquiry-field">Message<textarea rows="9" maxLength="4000" value={message} placeholder="Choose a template above or write your own message." onChange={(event) => setMessage(event.target.value)} /></label>
      <div className="enquiry-actions">
        {text && canWhatsapp ? <a className="admin-primary" href={whatsappLink(lead, text)} target="_blank" rel="noreferrer" onClick={() => open('whatsapp', text)}>Open in WhatsApp</a> : <button type="button" className="admin-primary" disabled>Open in WhatsApp</button>}
        {text ? <a className="enquiry-secondary" href={emailLink(lead, subject, text)} onClick={() => open('email', subject ? `Subject: ${subject}\n\n${text}` : text)}>Open in email</a> : <button type="button" className="enquiry-secondary" disabled>Open in email</button>}
        <a className="enquiry-secondary" href={`tel:${lead.phone.replace(/[^+\d]/g, '')}`} onClick={() => open('call', '')}>Call</a>
      </div>
      {pending && <div className="enquiry-confirm">
        {pending.kind === 'call' ? <label className="enquiry-field">How did the call go?<input maxLength="1000" value={callResult} placeholder="For example: no answer, will try again tomorrow" onChange={(event) => setCallResult(event.target.value)} /></label> : <p>Did you send the {channelNames[pending.kind]}? Saving it adds it to the history{lead.status === 'New' ? ' and marks the enquiry as Contacted' : ''}.</p>}
        <div className="enquiry-actions"><button type="button" className="admin-primary" disabled={busy} onClick={logReply}>{pending.kind === 'call' ? 'Save call' : 'Yes, I sent it'}</button><button type="button" className="enquiry-secondary" onClick={() => setPending(null)}>{pending.kind === 'call' ? 'Cancel' : 'Not sent'}</button></div>
      </div>}
    </section>

    <section><h3>Progress</h3>
      <div className="enquiry-progress">
        <label className="enquiry-field">Status<select value={lead.status} disabled={busy} onChange={(event) => update({ status: event.target.value }, 'Status updated.')}>{statusList.map((status) => <option key={status}>{status}</option>)}</select></label>
        <form onSubmit={(event) => { event.preventDefault(); update({ assigned_to: assigned }, 'Assignment saved.') }}><label className="enquiry-field">Assigned to<input maxLength="120" placeholder="Team member" value={assigned} onChange={(event) => setAssigned(event.target.value)} /></label><button className="enquiry-secondary" disabled={busy || assigned.trim() === (lead.assigned_to || '')}>Save</button></form>
      </div>
      <div className="enquiry-follow" role="group" aria-label="Follow-up reminder"><span>Follow up: <strong>{lead.follow_up_on ? formatDay(lead.follow_up_on) : 'not set'}</strong></span>
        {[['Tomorrow', 1], ['In 3 days', 3], ['In a week', 7]].map(([label, days]) => <button type="button" key={label} disabled={busy} onClick={() => update({ follow_up_on: dayFromNow(days) }, 'Follow-up set.')}>{label}</button>)}
        <input type="date" aria-label="Choose a follow-up date" key={lead.follow_up_on} min={dayFromNow(0)} disabled={busy} defaultValue={lead.follow_up_on || ''} onBlur={(event) => { const day = event.target.value; if (day && event.target.validity.valid && day !== lead.follow_up_on) update({ follow_up_on: day }, 'Follow-up set.') }} />
        {lead.follow_up_on && <button type="button" disabled={busy} onClick={() => update({ follow_up_on: '' }, 'Follow-up cleared.')}>Clear</button>}
      </div>
    </section>

    <section><h3>History</h3>
      <form className="enquiry-note" onSubmit={addNote}><label className="enquiry-field">Private note<textarea rows="2" maxLength="4000" value={note} placeholder="Only staff can see this." onChange={(event) => setNote(event.target.value)} /></label><button className="enquiry-secondary" disabled={busy || !note.trim()}>Add note</button></form>
      <ol className="enquiry-history">{activity.map((item) => <li key={item.id} className={item.kind === 'update' ? 'is-update' : ''}><div><strong>{activityNames[item.kind] || item.kind}</strong><time dateTime={item.created_at}>{formatTime(item.created_at)}</time></div><p>{item.body}</p></li>)}
        <li className="is-update"><div><strong>Enquiry received</strong><time dateTime={lead.created_at}>{formatTime(lead.created_at)}</time></div></li></ol>
    </section>
  </article>
}
