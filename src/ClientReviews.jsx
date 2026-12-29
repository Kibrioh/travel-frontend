import { useEffect, useRef, useState } from 'react'
import { apiFetch } from './api.js'
import { Stars } from './HomeSections.jsx'
import { readResult } from './tripPlan.js'

const ratingNames = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent']
const initials = (name) => name.split(/\s+/).map((word) => [...word][0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
const monthOf = (value) => new Date(value).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
const loadPage = (page) => apiFetch(`/api/reviews?page=${page}`).then(readResult)

function ReviewForm({ onClose }) {
  const [rating, setRating] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [thanks, setThanks] = useState('')
  const form = useRef(null)

  useEffect(() => { form.current?.scrollIntoView({ block: 'start' }) }, [])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await apiFetch('/api/reviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      })
      setThanks((await readResult(response)).message)
    } catch (requestError) { setError(requestError.message) }
    finally { setBusy(false) }
  }

  if (thanks) return <p className="form-status review-thanks" role="status">{thanks}</p>

  return <form className="review-form" id="write-review" ref={form} onSubmit={submit}>
    <h3>Tell us about your trip</h3>
    <fieldset className="review-rating"><legend>Your rating</legend>
      <div>{ratingNames.map((label, index) => <label key={label} className={index < rating ? 'is-on' : ''}><input type="radio" name="rating" value={index + 1} required checked={rating === index + 1} onChange={() => setRating(index + 1)} /><span aria-hidden="true">★</span><span className="review-hidden">{index + 1} {index ? 'stars' : 'star'}, {label}</span></label>)}</div>
      <span aria-hidden="true">{rating ? ratingNames[rating - 1] : 'Choose from 1 to 5 stars'}</span>
    </fieldset>
    <div className="form-grid">
      <label className="field"><span>YOUR NAME <b>*</b></span><input name="name" autoComplete="name" required minLength="2" maxLength="60" /></label>
      <label className="field"><span>EMAIL ADDRESS, NOT PUBLISHED <b>*</b></span><input name="email" type="email" autoComplete="email" required /></label>
      <label className="field"><span>COUNTRY</span><input name="country" autoComplete="country-name" maxLength="60" /></label>
      <label className="field"><span>WHERE DID YOU GO?</span><input name="trip" maxLength="100" placeholder="For example, Maasai Mara" /></label>
      <label className="field field-full"><span>YOUR REVIEW <b>*</b></span><textarea name="body" rows="5" required minLength="20" maxLength="1500" placeholder="What stood out, and what could have been better?" /></label>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" /></label>
    </div>
    <label className="checkbox-line consent-line"><input type="checkbox" name="publish_consent" value="yes" required /><span>I travelled with Infinity, and I agree to my name, country, trip and review being published on this website.</span></label>
    {error && <p className="review-error" role="alert">{error}</p>}
    <div className="review-actions"><button className="button button-dark" disabled={busy}>{busy ? 'Sending…' : 'Send my review'}</button><button type="button" className="review-cancel" onClick={onClose}>Cancel</button></div>
  </form>
}

function ReviewCard({ review }) {
  const [open, setOpen] = useState(false)
  const [long, setLong] = useState(false)
  const text = useRef(null)
  const textId = `review-text-${review.id}`

  // Only offer "Read more" when the preview really cuts the review short at this width.
  useEffect(() => {
    if (open) return undefined
    const element = text.current
    const observer = new ResizeObserver(() => setLong(element.scrollHeight > element.clientHeight + 2))
    observer.observe(element)
    return () => observer.disconnect()
  }, [open])

  return <figure className="review-card">
    <Stars value={review.rating} />
    <blockquote id={textId} ref={text} className={open ? '' : 'is-preview'}>{review.body}</blockquote>
    {long && <button type="button" className="review-toggle" aria-expanded={open} aria-controls={textId} onClick={() => setOpen(!open)}>{open ? 'Read less' : 'Read more'}<span className="review-hidden"> of the review by {review.name}</span><span className="review-chevron" aria-hidden="true" /></button>}
    <figcaption><span className="review-country" aria-hidden="true">{initials(review.name)}</span><span><strong>{review.name}</strong><small>{[review.country, review.trip, monthOf(review.created_at)].filter(Boolean).join(' · ')}</small></span></figcaption>
  </figure>
}

export default function ClientReviews() {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [writing, setWriting] = useState(() => window.location.hash === '#write-review')

  useEffect(() => {
    let active = true
    loadPage(1).then((result) => { if (active) setData(result) }).catch(() => { if (active) setFailed(true) })
    const openForm = () => { if (window.location.hash === '#write-review') setWriting(true) }
    window.addEventListener('hashchange', openForm)
    return () => { active = false; window.removeEventListener('hashchange', openForm) }
  }, [])

  async function showMore() {
    setBusy(true)
    try {
      const next = await loadPage(data.page + 1)
      setData((current) => {
        const ids = new Set(current.reviews.map((review) => review.id))
        return { ...next, reviews: [...current.reviews, ...next.reviews.filter((review) => !ids.has(review.id))] }
      })
    } catch { setFailed(true) }
    finally { setBusy(false) }
  }

  return <section className="reviews-section section-pad" id="reviews" aria-labelledby="reviews-title"><div className="page-width">
    <div className="section-intro">
      <div><span className="eyebrow">FROM OUR PAST CLIENTS</span><h2 id="reviews-title">Stories they took home.</h2></div>
      <div className="section-intro-side">
        {data?.total > 0 && <p className="review-average"><Stars value={data.average} /> <strong>{data.average.toFixed(1)}</strong> from {data.total} {data.total === 1 ? 'review' : 'reviews'}</p>}
        {!writing && <button type="button" className="button button-dark" onClick={() => setWriting(true)}>Write a review</button>}
      </div>
    </div>
    {writing && <ReviewForm onClose={() => { setWriting(false); if (window.location.hash === '#write-review') window.history.replaceState(null, '', '/') }} />}
    {!data && !failed && <p className="review-note" role="status">Loading reviews…</p>}
    {failed && <p className="review-note" role="status">Reviews could not be loaded just now. Please try again later.</p>}
    {data?.total === 0 && <p className="review-note">No reviews yet. If you have travelled with us, we would love to hear how it went.</p>}
    {data?.reviews.length > 0 && <div className="review-grid">{data.reviews.map((review) => <ReviewCard key={review.id} review={review} />)}</div>}
    {data && data.reviews.length < data.total && <button type="button" className="review-more" disabled={busy} onClick={showMore}>{busy ? 'Loading…' : 'Show more reviews'}</button>}
  </div></section>
}
