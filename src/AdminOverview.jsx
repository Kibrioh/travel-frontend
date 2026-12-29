import { useEffect, useState } from 'react'
import { formatDay, getJson, repeatWhileVisible, statusClass, timeSince } from './adminApi.js'

const datePart = (value, options) => new Date(`${value}T00:00:00`).toLocaleDateString(undefined, options)

function Bars({ rows, onSelect }) {
  const most = Math.max(1, ...rows.map((row) => row.total))
  return <ul className="dash-bars">{rows.map(({ label, total }) => {
    const content = <><span className="dash-bar-label">{label}</span><span className="dash-bar-track"><span className="dash-bar" style={{ width: `${total / most * 100}%` }} /></span><strong>{total}</strong></>
    return <li key={label}>{onSelect ? <button type="button" onClick={() => onSelect(label)} title={`Show ${label} enquiries`}>{content}</button> : <div>{content}</div>}</li>
  })}</ul>
}

export default function AdminOverview({ onOpen, onList, onReviews, onError }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const stop = repeatWhileVisible(() => getJson('/api/admin/summary')
      .then((result) => { if (active) { setSummary(result); setError('') } })
      .catch((requestError) => { if (active) { setError(requestError.message); onError(requestError) } }))
    return () => { active = false; stop() }
  }, [onError])

  if (!summary) return error ? <p className="admin-error" role="alert">{error}</p> : <div className="admin-empty">Loading the overview…</div>

  const thisWeek = summary.per_week.at(-1).total
  const lastWeek = summary.per_week.at(-2).total
  const mostInWeek = Math.max(1, ...summary.per_week.map((week) => week.total))
  const confirmed = summary.by_status.find((item) => item.status === 'Confirmed').total

  return <>
    <div className="admin-heading"><div><h1>Overview</h1><p>What needs a reply, and how enquiries are moving.</p></div></div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    {summary.reviews_pending > 0 && <button type="button" className="dash-reviews" onClick={onReviews}>{summary.reviews_pending} {summary.reviews_pending === 1 ? 'review is' : 'reviews are'} waiting for your approval →</button>}
    <div className="dash-tiles">
      <button type="button" className={summary.waiting ? 'is-urgent' : ''} onClick={() => onList('New')}><span>Waiting for a reply</span><strong>{summary.waiting}</strong><small>{summary.waiting ? 'Open new enquiries' : 'All caught up'}</small></button>
      <button type="button" className={summary.due ? 'is-urgent' : ''} onClick={() => onList('Follow-ups due')}><span>Follow-ups due</span><strong>{summary.due}</strong><small>{summary.due ? 'Open follow-ups' : 'None due today'}</small></button>
      <button type="button" onClick={() => onList('All enquiries')}><span>New this week</span><strong>{thisWeek}</strong><small>{lastWeek} last week</small></button>
      <button type="button" onClick={() => onList('Confirmed')}><span>Confirmed trips</span><strong>{confirmed}</strong><small>of {summary.total} enquiries in total</small></button>
    </div>
    <div className="dash-columns">
      <section className="dash-panel"><h2>Needs attention</h2>
        {summary.attention.length === 0 ? <p className="dash-quiet">No enquiries are waiting and no follow-ups are due.</p> : <ul className="dash-attention">{summary.attention.map((lead) => <li key={lead.id}><button type="button" onClick={() => onOpen(lead.id)}>
          <span><strong>{lead.name}</strong><small>{lead.destination}</small></span>
          <span className="dash-attention-side"><span className={statusClass(lead.status)}>{lead.status}</span><small>{lead.status === 'New' ? `Received ${timeSince(lead.created_at)}` : `Follow-up due ${formatDay(lead.follow_up_on)}`}</small></span>
        </button></li>)}</ul>}
      </section>
      <section className="dash-panel"><h2>Enquiries by status</h2><Bars rows={summary.by_status.map((item) => ({ label: item.status, total: item.total }))} onSelect={onList} /></section>
      <section className="dash-panel"><h2>Enquiries per week</h2>
        <ol className="dash-weeks">{summary.per_week.map(({ week, total }) => <li key={week} title={`Week of ${formatDay(week)}: ${total}`}>
          <strong>{total}</strong><span className="dash-week-bar" style={{ height: `${total / mostInWeek * 130}px` }} /><small><span className="dash-sr">Week of </span>{datePart(week, { day: 'numeric' })}<br />{datePart(week, { month: 'short' })}</small>
        </li>)}</ol>
        <p className="dash-quiet">Each date is the Monday the week starts.</p>
      </section>
      <section className="dash-panel"><h2>Most requested destinations</h2>{summary.destinations.length === 0 ? <p className="dash-quiet">Destinations appear after the first enquiry.</p> : <Bars rows={summary.destinations.map((item) => ({ label: item.destination, total: item.total }))} />}</section>
    </div>
  </>
}
