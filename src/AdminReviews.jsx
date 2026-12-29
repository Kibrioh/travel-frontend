import { useCallback, useEffect, useState } from 'react'
import { formatTime, getJson, repeatWhileVisible, sendJson } from './adminApi.js'

const reviewStatuses = ['Pending', 'Published', 'Hidden']
const emptyText = { Pending: 'No reviews are waiting for approval.', Published: 'No reviews are published yet.', Hidden: 'No reviews are hidden.' }

export default function AdminReviews({ csrf, onOpenEnquiry, onError }) {
  const [status, setStatus] = useState('Pending')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [version, setVersion] = useState(0)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const fail = useCallback((requestError) => { setError(requestError.message); onError(requestError) }, [onError])

  useEffect(() => {
    let active = true
    const stop = repeatWhileVisible(() => getJson(`/api/admin/reviews?status=${status}&page=${page}`)
      .then((fresh) => { if (active) setResult({ ...fresh, status }) })
      .catch((requestError) => { if (active) fail(requestError) }))
    return () => { active = false; stop() }
  }, [status, page, version, fail])

  async function change(review, method, body, done) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await sendJson(`/api/admin/reviews/${review.id}`, method, csrf, body)
      setNotice(done)
      setDeleting(null)
      if (result.reviews.length === 1 && page > 1) setPage(page - 1)
      else setVersion((number) => number + 1)
    } catch (requestError) { fail(requestError) }
    finally { setBusy(false) }
  }

  const choose = (name) => { setStatus(name); setPage(1); setDeleting(null); setNotice(''); setError('') }
  const current = result?.status === status && result.page === page ? result : null

  return <>
    <div className="admin-heading"><div><h1>Reviews</h1><p>New reviews stay private until you publish them. Publish honest reviews even when they are critical, and hide only spam or abuse.</p></div></div>
    <div className="admin-filters review-filters" role="group" aria-label="Filter reviews">{reviewStatuses.map((name) => <button type="button" key={name} className={status === name ? 'active' : ''} aria-pressed={status === name} onClick={() => choose(name)}>{name}{result ? ` (${result.counts[name]})` : ''}</button>)}</div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    {notice && <p className="password-message" role="status">{notice}</p>}
    {!current ? !error && <div className="admin-empty">Loading reviews…</div> : current.reviews.length === 0 ? <div className="admin-empty">{emptyText[status]}</div> : <div className="review-queue">{current.reviews.map((review) => <article className="enquiry" key={review.id}>
      <header className="enquiry-head"><div><span className="lead-id">{formatTime(review.created_at)}</span><h2>{review.name}</h2></div><strong className="review-score">{review.rating} out of 5</strong></header>
      <p className="review-body">{review.body}</p>
      <p className="dash-quiet">{[review.country, review.trip, review.email].filter(Boolean).join(' · ')}</p>
      <p className="dash-quiet">{review.inquiry_id ? <button type="button" className="password-resend" onClick={() => onOpenEnquiry(review.inquiry_id)}>Same email as enquiry #{review.inquiry_id}</button> : 'No enquiry uses this email address.'}</p>
      {deleting === review.id ? <div className="enquiry-confirm"><p>Delete this review permanently?</p><div className="enquiry-actions"><button type="button" className="admin-primary" disabled={busy} onClick={() => change(review, 'DELETE', {}, 'Review deleted.')}>Delete review</button><button type="button" className="enquiry-secondary" onClick={() => setDeleting(null)}>Keep it</button></div></div> : <div className="enquiry-actions">
        {status !== 'Published' && <button type="button" className="admin-primary" disabled={busy} onClick={() => change(review, 'PATCH', { status: 'Published' }, 'Review published on the website.')}>Publish</button>}
        {status !== 'Hidden' && <button type="button" className="enquiry-secondary" disabled={busy} onClick={() => change(review, 'PATCH', { status: 'Hidden' }, 'Review hidden from the website.')}>Hide</button>}
        <button type="button" className="enquiry-secondary" disabled={busy} onClick={() => setDeleting(review.id)}>Delete</button>
      </div>}
    </article>)}</div>}
    {current && (page > 1 || current.counts[status] > page * 30) && <div className="enquiry-actions"><button type="button" className="enquiry-secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Newer</button><button type="button" className="enquiry-secondary" disabled={current.counts[status] <= page * 30} onClick={() => setPage(page + 1)}>Older</button></div>}
  </>
}
