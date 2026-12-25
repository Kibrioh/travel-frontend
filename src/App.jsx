import { useEffect, useState } from 'react'
import './App.css'
import { siteUrl, socialProfiles, SocialLinks, whatsappNumber } from './siteConfig.jsx'
import { WhatsAppIcon } from './SocialIcons.jsx'
import Logo from './Logo.jsx'
import { ClientReviews, GoogleRating, PartnersMarquee, SafariExperiences } from './HomeSections.jsx'

const destinations = [
  { name: 'Maasai Mara', country: 'KENYA · WILDLIFE', text: 'Golden grasslands, big skies and unforgettable game drives.', image: 'photo-1516026672322-bc52d61a55d5', position: 'center' },
  { name: 'Amboseli', country: 'KENYA · ELEPHANTS', text: 'Meet great herds beneath the wide-open skies of the south.', image: 'photo-1516426122078-c23e76319801', position: 'center' },
  { name: 'Diani Beach', country: 'KENYA · COAST', text: 'Slow down beside the Indian Ocean on Kenya’s beautiful coast.', image: 'photo-1500375592092-40eb2168fd21', position: 'center' },
  { name: 'Mount Kenya', country: 'KENYA · ADVENTURE', text: 'Find a new perspective on trails, forests and mountain air.', image: 'photo-1464822759023-fed622ff2c3b', position: 'center' },
  { name: 'Tsavo', country: 'KENYA · WILDERNESS', text: 'Explore vast landscapes and the untamed spirit of wild Kenya.', image: 'photo-1511497584788-876760111969', position: 'center' },
  { name: 'Samburu', country: 'KENYA · CULTURE & NATURE', text: 'Discover distinctive wildlife and striking northern landscapes.', image: 'photo-1518837695005-2083093ee35b', position: 'center' },
]

const trips = [
  { slug: 'maasai-mara-safari', name: '3 Days Maasai Mara Safari', type: 'Safari', days: '3 days · 2 nights', place: 'Maasai Mara', image: 'photo-1516026672322-bc52d61a55d5', text: 'Wildlife, guided game drives and a stay chosen around your travel style.' },
  { slug: 'amboseli-tsavo', name: '4 Days Amboseli & Tsavo', type: 'Safari', days: '4 days · 3 nights', place: 'Amboseli · Tsavo', image: 'photo-1516426122078-c23e76319801', text: 'Pair elephant country with the wide-open wilderness of Tsavo.' },
  { slug: 'kenya-coast-escape', name: '5 Days Kenya Coast Escape', type: 'Beach', days: '5 days · 4 nights', place: 'Diani Beach', image: 'photo-1500375592092-40eb2168fd21', text: 'A relaxed coast stay shaped around your dates and pace.' },
  { slug: 'kenya-safari-adventure', name: '7 Days Kenya Safari Adventure', type: 'Safari', days: '7 days · 6 nights', place: 'Kenya', image: 'photo-1511497584788-876760111969', text: 'A multi-stop journey through some of Kenya’s best-loved landscapes.' },
]

const waMessage = (destination = 'Kenya') => `Hello Infinity Tours and Travel Agency. I would like to enquire about a trip to ${destination}.`
const waLink = (destination) => whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waMessage(destination))}` : '/enquire'
const photoUrl = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? '↗' : '→'}</span>
}

function BrandMark() {
  return <a className="brand" href="/" aria-label="Infinity Tours and Travel Agency home">
    <Logo />
  </a>
}

function SectionIntro({ eyebrow, title, copy, link, href }) {
  return <div className="section-intro">
    <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>
    <div className="section-intro-side"><p>{copy}</p>{link && <a className="text-link" href={href}>{link}<Arrow /></a>}</div>
  </div>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [tripStyle, setTripStyle] = useState('Any experience')

  useEffect(() => {
    if (!siteUrl) return
    const canonical = document.querySelector('link[rel="canonical"]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }))
    canonical.href = `${siteUrl}/`
    const socialUrl = document.querySelector('meta[property="og:url"]') || document.head.appendChild(Object.assign(document.createElement('meta'), { property: 'og:url' }))
    socialUrl.content = canonical.href
    const schema = document.querySelector('script[type="application/ld+json"]')
    if (schema) {
      try {
        const agency = JSON.parse(schema.textContent)
        agency.url = siteUrl
        if (socialProfiles.length) agency.sameAs = socialProfiles.map(({ href }) => href)
        schema.textContent = JSON.stringify(agency)
      } catch { /* Keep the static schema if it cannot be parsed. */ }
    }
  }, [])

  const handleTripSearch = (event) => {
    event.preventDefault()
    const planner = new FormData(event.currentTarget)
    const params = new URLSearchParams()
    const destination = planner.get('destination')
    const travelDate = planner.get('travel_date')
    const travellerCount = Number(planner.get('travellers') || 2)
    if (destination && destination !== 'Any destination') params.set('destination', destination)
    if (travelDate) params.set('travel_date', travelDate)
    if (travellerCount > 4) params.set('travellers', '5+ travellers')
    else params.set('travellers', `${travellerCount} ${travellerCount === 1 ? 'traveller' : 'travellers'}`)
    if (tripStyle !== 'Any experience') params.set('trip_style', tripStyle)
    window.location.assign(`/enquire?${params.toString()}`)
  }

  return <>
    <header className="site-header">
      <div className="nav-wrap">
        <BrandMark />
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-controls="primary-menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        <nav id="primary-menu" className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a onClick={() => setMenuOpen(false)} href="/destinations">Destinations</a><a onClick={() => setMenuOpen(false)} href="/tours">Safaris &amp; Tours</a><a onClick={() => setMenuOpen(false)} href="/accommodation">Accommodation</a><a onClick={() => setMenuOpen(false)} href="/travel-styles">Travel styles</a><a onClick={() => setMenuOpen(false)} href="/about">Our story</a><a onClick={() => setMenuOpen(false)} href="/contact">Contact</a>
          <a className="button button-dark nav-cta" href="/enquire">Plan my trip <Arrow diagonal /></a>
        </nav>
      </div>
    </header>

    <main>
      <section className="hero" id="home">
        <img className="hero-image" src={photoUrl('photo-1516026672322-bc52d61a55d5', 2200)} alt="Elephants moving through the golden grasslands of an East African savannah" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-content page-width">
          <span className="hero-kicker"><span className="kicker-line" /> YOUR NEXT CHAPTER BEGINS HERE</span>
          <h1>Explore beyond.<br /><em>Experience more.</em></h1>
          <p>Discover Kenya and East Africa through unforgettable safaris, coastal escapes and tailor-made adventures.</p>
          <div className="hero-actions"><a className="button button-sand" href="/tours">Explore journeys <Arrow /></a><a className="button button-glass" href="/enquire">Plan my trip <Arrow diagonal /></a></div>
        </div>
        <div className="hero-note"><span className="note-mark">∞</span><span>Made for the way<br />you want to travel</span></div>
        <div className="hero-index"><span>01</span><span className="index-rule" /><span>KENYA &amp; EAST AFRICA</span></div>
      </section>

      <section className="trip-finder page-width" aria-label="Quick trip planner">
        <div className="finder-intro"><span className="finder-icon">✳</span><div><strong>Where do you want to visit?</strong><span>Let’s find your kind of adventure.</span></div></div>
        <form className="finder-form" onSubmit={handleTripSearch}>
          <label><span>DESTINATION</span><select name="destination"><option>Any destination</option>{destinations.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
          <label><span>WHEN</span><input name="travel_date" aria-label="Preferred travel date" type="date" /></label>
          <label><span>TRAVELLERS</span><select name="travellers" aria-label="Number of travellers">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'traveller' : 'travellers'}</option>)}</select></label>
          <label><span>TRIP STYLE</span><select value={tripStyle} onChange={(e) => setTripStyle(e.target.value)}><option>Any experience</option><option>Safari</option><option>Beach</option><option>Adventure</option><option>Family</option><option>Honeymoon</option><option>Luxury</option></select></label>
          <button className="button button-dark finder-submit" type="submit">Find my adventure <Arrow /></button>
        </form>
      </section>

      <section className="destinations section-pad page-width" id="destinations">
        <SectionIntro eyebrow="A LAND OF MANY WORLDS" title={<>Find your somewhere.</>} copy="From wide-open savannah to the calm of the coast, Kenya is full of places that stay with you." link="Explore destinations" href="/destinations" />
        <div className="destination-grid">{destinations.slice(0, 3).map((destination, index) => <a className={`destination-card destination-card-${index + 1}`} href={`/destinations/${destination.name.toLowerCase().replaceAll(' ', '-')}`} key={destination.name}>
          <img src={photoUrl(destination.image, 900)} alt={`${destination.name} landscape`} loading="lazy" style={{ objectPosition: destination.position }} />
          <span className="destination-count">0{index + 1}</span><div className="destination-copy"><span>{destination.country}</span><h3>{destination.name}</h3><p>{destination.text}</p><span className="circle-arrow"><Arrow diagonal /></span></div>
        </a>)}</div>
      </section>

      <section className="tour-section section-pad" id="tours">
        <div className="page-width"><SectionIntro eyebrow="THE JOURNEY, YOUR WAY" title={<>A few ways to begin.</>} copy="Use these sample journeys as a starting point. We’ll shape the details, pace and inclusions around you." link="View all sample tours" href="/tours" />
          <div className="tour-grid">{trips.slice(0, 3).map((trip) => <article className="tour-card" key={trip.name}>
            <a className="tour-image" href={`/tours/${trip.slug}`} aria-label={`View sample itinerary for ${trip.name}`}><img src={photoUrl(trip.image, 900)} alt={`${trip.place} travel experience`} loading="lazy" /><span className="tour-badge">{trip.type}</span><span className="tour-image-arrow"><Arrow diagonal /></span></a>
            <div className="tour-meta"><span>{trip.days}</span><span className="meta-dot" /> <span>{trip.place}</span></div>
            <h3>{trip.name}</h3><p>{trip.text}</p>
            <div className="tour-card-bottom"><span className="price-label">Tailored quote</span><a className="text-link" href={`/tours/${trip.slug}`}>View trip <Arrow /></a></div>
          </article>)}</div>
          <p className="pricing-note">Trip outlines are starting points. Pricing and availability are confirmed in your personalized quotation.</p>
        </div>
      </section>

      <SafariExperiences />

      <section className="planning-steps section-pad page-width" aria-labelledby="planning-steps-title">
        <div className="planning-steps-heading"><span className="eyebrow">A CLEAR WAY FORWARD</span><h2 id="planning-steps-title">From first idea to a trip you can review.</h2><p>You can start with a destination, a sample itinerary or just the kind of experience you want.</p></div>
        <ol className="planning-steps-grid">
          <li><span>01</span><h3>Explore your options</h3><p>Compare destinations and browse sample itineraries to see what might suit your time and interests.</p><a className="text-link" href="/destinations">Browse destinations <Arrow /></a></li>
          <li><span>02</span><h3>Tell us what matters</h3><p>Share your dates, group size, preferred pace and any practical needs in a short enquiry.</p><a className="text-link" href="/enquire">Open the trip form <Arrow /></a></li>
          <li><span>03</span><h3>Review the proposal</h3><p>We check availability and send a tailored quotation with the route, inclusions and costs to review.</p><a className="text-link" href="/booking-information">See how booking works <Arrow /></a></li>
        </ol>
      </section>

      <GoogleRating />
      <ClientReviews />

      <section className="home-cta"><div className="page-width home-cta-inner"><div><span className="eyebrow">NEED A HAND CHOOSING?</span><h2>Tell us what you have in mind.</h2><p>A destination, a date range or even a rough idea is enough to get started.</p></div><div className="home-cta-actions"><a className="button button-sand" href="/enquire">Plan my trip <Arrow diagonal /></a><a className="text-link" href="/travel-styles">Explore travel styles <Arrow /></a></div></div></section>
    </main>

    <footer className="site-footer" id="footer"><PartnersMarquee /><div className="footer-main page-width"><div className="footer-brand"><p>Thoughtful travel planning, clear communication and memorable experiences across Kenya and East Africa.</p><a className="footer-mail" href="/enquire">Enquire about a trip <Arrow diagonal /></a><SocialLinks /></div><div className="footer-column"><span>EXPLORE</span><a href="/destinations">Destinations</a><a href="/tours">Safaris &amp; Tours</a><a href="/accommodation">Accommodation</a><a href="/travel-styles">Travel styles</a><a href="/travel-guide">Travel guide</a><a href="/faq">Frequently asked questions</a></div><div className="footer-column"><span>INFINITY</span><a href="/about">Our story</a><a href="/enquire">Plan a trip</a><a href="/contact">Contact</a><a href="/privacy">Privacy notice</a><a href="/booking-information">Booking information</a></div><div className="footer-news"><span>PLAN WITH CONFIDENCE</span><p>Tell us your dates and interests. We will help you explore the options.</p><a className="button button-sand" href="/contact">Talk to our team <Arrow diagonal /></a></div></div>
      <div className="footer-bottom page-width"><span>© {new Date().getFullYear()} Infinity Tours and Travel Agency</span><span>Explore beyond. Experience more.</span><div><a href="/privacy">Privacy</a><a href="/booking-information">Booking information</a></div></div>
    </footer>
    <a className={whatsappNumber ? 'floating-whatsapp floating-whatsapp-icon' : 'floating-whatsapp'} href={waLink('Kenya')} aria-label={whatsappNumber ? 'Chat with Infinity Tours and Travel on WhatsApp' : 'Start a trip enquiry'} title={whatsappNumber ? 'Chat on WhatsApp' : 'Plan a trip'}>{whatsappNumber ? <WhatsAppIcon/> : <b>Plan a trip</b>}</a>
  </>
}

export default App
