import './HomeSections.css'
import { clientReviews, googleRating, partners, reviewPlaceholders, safariExperiences } from './siteContent.js'

const photoUrl = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`
const showPreviews = import.meta.env.DEV

function GoogleMark() {
  return <svg className="google-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A24 24 0 0 0 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
}

const partnerIcons = {
  tripadvisor: <><circle cx="7" cy="13" r="4.2" /><circle cx="17" cy="13" r="4.2" /><circle cx="7" cy="13" r="1.2" /><circle cx="17" cy="13" r="1.2" /><path d="M3 8.5h3.2C9.6 6.4 14.4 6.4 17.8 8.5H21" /></>,
  safaribookings: <><path d="M12 20v-8M12 14l-4-4M12 13l4-4M7 20h10" /><path d="M3 9.5C5 5.5 9 4 12 4s7 1.5 9 5.5z" /></>,
}

function Stars({ value }) {
  const percent = Math.max(0, Math.min(5, value || 0)) * 20
  return <span className="stars" role="img" aria-label={value ? `${value} out of 5 stars` : 'No rating added yet'}>
    <span aria-hidden="true">★★★★★</span><span className="stars-fill" aria-hidden="true" style={{ width: `${percent}%` }}>★★★★★</span>
  </span>
}

function PreviewNote({ children }) {
  return <p className="preview-note"><strong>Preview only.</strong> {children}</p>
}

export function SafariExperiences({ headingLevel: Heading = 'h2' }) {
  return <section className="experience-section section-pad" id="safari-experiences" aria-labelledby="experiences-title"><div className="page-width">
    <div className="section-intro">
      <div><span className="eyebrow">THREE WAYS TO SEE THE WILD</span><Heading id="experiences-title">By night, by balloon, by air.</Heading></div>
      <div className="section-intro-side"><p>Add one of these experiences to a wider safari, or build the whole trip around it.</p><a className="text-link" href="/enquire">Ask about an experience<span aria-hidden="true" className="arrow">→</span></a></div>
    </div>
    <div className="style-grid experience-grid">{safariExperiences.map((item, index) => <a className="style-card" href={`/safaris/${item.slug}`} key={item.slug}>
      <img src={photoUrl(item.image)} alt="" loading="lazy" /><span className="style-number">0{index + 1}</span>
      <div><span className="experience-tag">{item.tag}</span><h3>{item.name}</h3><p>{item.text}</p><span className="style-arrow"><span aria-hidden="true" className="arrow">↗</span></span></div>
    </a>)}</div>
  </div></section>
}

export function GoogleRating() {
  const { rating, count, url } = googleRating
  const ready = Boolean(rating && count && url)
  if (!ready && !showPreviews) return null

  return <section className="google-section page-width" aria-labelledby="google-title">
    <div className="google-panel">
      <div className="google-heading"><GoogleMark /><div><span className="eyebrow">GOOGLE RATING</span><h2 id="google-title">Rated by travellers on Google.</h2></div></div>
      <div className="google-score"><strong>{ready ? Number(rating).toFixed(1) : '–.–'}</strong><div><Stars value={ready ? rating : 0} /><span>{ready ? `From ${count} Google ${count === 1 ? 'review' : 'reviews'}` : 'Number of reviews'}</span></div></div>
      {ready ? <a className="button button-dark" href={url} target="_blank" rel="noreferrer">See us on Google <span aria-hidden="true" className="arrow">↗</span></a> : <span className="button button-dark google-button-preview">See us on Google</span>}
    </div>
    {!ready && <PreviewNote>Add your real Google rating, review count and link in src/siteContent.js. The live site hides this section until then.</PreviewNote>}
  </section>
}

export function ClientReviews() {
  const ready = clientReviews.length > 0
  if (!ready && !showPreviews) return null
  const reviews = ready ? clientReviews : reviewPlaceholders

  return <section className="reviews-section section-pad" aria-labelledby="reviews-title"><div className="page-width">
    <div className="section-intro">
      <div><span className="eyebrow">FROM OUR PAST CLIENTS</span><h2 id="reviews-title">Stories they took home.</h2></div>
      <div className="section-intro-side"><p>Travellers from around the world, in their own words.</p></div>
    </div>
    {!ready && <PreviewNote>Add real client reviews in src/siteContent.js to replace these placeholders. The live site hides this section until then.</PreviewNote>}
    <div className="review-grid">{reviews.map((review, index) => <figure className={ready ? 'review-card' : 'review-card is-placeholder'} key={`${review.code}-${index}`}>
      <Stars value={ready ? review.rating : 0} />
      <blockquote>{ready ? review.text : `A review from a client in the ${review.country} goes here.`.replace(/the (Germany|Australia|Kenya)/, '$1')}</blockquote>
      <figcaption><span className="review-country" aria-hidden="true">{review.code}</span><span><strong>{ready ? review.name : 'Client name'}</strong><small>{[review.country, review.trip, review.source && `via ${review.source}`].filter(Boolean).join(' · ')}</small></span></figcaption>
    </figure>)}</div>
  </div></section>
}

function Partner({ partner, hidden }) {
  const content = partner.logo
    ? <img className="partner-logo" src={partner.logo.src} width={partner.logo.width} height={partner.logo.height} alt={`${partner.note} (${partner.name})`} />
    : <>{partner.id === 'google' ? <GoogleMark /> : <svg className="partner-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{partnerIcons[partner.id]}</svg>}<span><strong>{partner.name}</strong><small>{partner.note}</small></span></>
  return <li aria-hidden={hidden || undefined}>{partner.href
    ? <a className="partner" href={partner.href} target="_blank" rel="noreferrer" tabIndex={hidden ? -1 : undefined}>{content}</a>
    : <span className="partner">{content}</span>}</li>
}

// The track holds identical halves and moves by exactly one half, so the loop has no visible jump.
// Each half repeats the list to stay wider than large screens. Only the first copy is read aloud.
export function PartnersMarquee() {
  const copies = [0, 1, 2, 3, 4, 5, 6, 7]
  return <section className="partners" aria-label="Our partners">
    <span className="partners-title">OUR PARTNERS</span>
    <div className="partners-window"><ul className="partners-track">{copies.flatMap((copy) => partners.map((partner) => <Partner key={`${copy}-${partner.id}`} partner={partner} hidden={copy > 0} />))}</ul></div>
  </section>
}
