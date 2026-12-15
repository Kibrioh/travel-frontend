import { useMemo, useState } from 'react'
import './App.css'

const destinations = [
  { name: 'Maasai Mara', country: 'KENYA · WILDLIFE', text: 'Golden grasslands, big skies and unforgettable game drives.', image: 'photo-1516026672322-bc52d61a55d5', position: 'center' },
  { name: 'Amboseli', country: 'KENYA · ELEPHANTS', text: 'Meet great herds beneath the wide-open skies of the south.', image: 'photo-1516426122078-c23e76319801', position: 'center' },
  { name: 'Diani Beach', country: 'KENYA · COAST', text: 'Slow down beside the Indian Ocean on Kenya’s beautiful coast.', image: 'photo-1500375592092-40eb2168fd21', position: 'center' },
  { name: 'Mount Kenya', country: 'KENYA · ADVENTURE', text: 'Find a new perspective on trails, forests and mountain air.', image: 'photo-1464822759023-fed622ff2c3b', position: 'center' },
  { name: 'Tsavo', country: 'KENYA · WILDERNESS', text: 'Explore vast landscapes and the untamed spirit of wild Kenya.', image: 'photo-1511497584788-876760111969', position: 'center' },
  { name: 'Samburu', country: 'KENYA · CULTURE & NATURE', text: 'Discover distinctive wildlife and striking northern landscapes.', image: 'photo-1518837695005-2083093ee35b', position: 'center' },
]

const trips = [
  { name: '3 Days Maasai Mara Safari', type: 'Safari', days: '3 days · 2 nights', place: 'Maasai Mara', image: 'photo-1516026672322-bc52d61a55d5', text: 'Wildlife, guided game drives and a stay chosen around your travel style.' },
  { name: '4 Days Amboseli & Tsavo', type: 'Safari', days: '4 days · 3 nights', place: 'Amboseli · Tsavo', image: 'photo-1516426122078-c23e76319801', text: 'Pair elephant country with the wide-open wilderness of Tsavo.' },
  { name: '5 Days Kenya Coast Escape', type: 'Beach', days: '5 days · 4 nights', place: 'Diani Beach', image: 'photo-1500375592092-40eb2168fd21', text: 'A relaxed coast stay shaped around your dates and pace.' },
  { name: '7 Days Kenya Safari Adventure', type: 'Safari', days: '7 days · 6 nights', place: 'Kenya', image: 'photo-1511497584788-876760111969', text: 'A multi-stop journey through some of Kenya’s best-loved landscapes.' },
]

const styles = [
  ['Safari adventures', 'Wildlife, nature and memorable game-drive experiences.', 'photo-1516026672322-bc52d61a55d5'],
  ['Beach holidays', 'Time to unwind along Kenya’s beautiful coastline.', 'photo-1500375592092-40eb2168fd21'],
  ['Adventure trips', 'Hiking, trekking and outdoor experiences with room to explore.', 'photo-1464822759023-fed622ff2c3b'],
  ['Family holidays', 'Thoughtful plans for shared discoveries and easy-going days.', 'photo-1470770841072-f978cf4d019e'],
  ['Honeymoon escapes', 'A special journey planned around the moments that matter.', 'photo-1518837695005-2083093ee35b'],
  ['Luxury travel', 'Personalized arrangements and stays selected to suit your trip.', 'photo-1470770841072-f978cf4d019e'],
]

const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '')
const waMessage = (destination = 'Kenya') => `Hello Infinity Tours and Travel Agency. I would like to enquire about a trip to ${destination} for travellers around a date.`
const waLink = (destination) => whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waMessage(destination))}` : '#plan'
const photoUrl = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? '↗' : '→'}</span>
}

function BrandMark() {
  return <a className="brand" href="#home" aria-label="Infinity Tours and Travel Agency home">
    <span className="brand-symbol" aria-hidden="true">∞</span>
    <span className="brand-name">INFINITY <small>TOURS &amp; TRAVEL AGENCY</small></span>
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
  const [tripType, setTripType] = useState('Any experience')
  const [tripDefaults, setTripDefaults] = useState({ destination: '', travel_date: '', travellers: '2 travellers' })
  const [formStatus, setFormStatus] = useState('')
  const [formBusy, setFormBusy] = useState(false)
  const [newsletterStatus, setNewsletterStatus] = useState('')
  const visibleTrips = useMemo(() => tripType === 'Any experience' ? trips : trips.filter((trip) => trip.type === tripType), [tripType])

  const handleTripSearch = (event) => {
    event.preventDefault()
    const planner = new FormData(event.currentTarget)
    const travellerCount = Number(planner.get('travellers') || 2)
    setTripDefaults({
      destination: planner.get('destination') === 'Any destination' ? '' : planner.get('destination'),
      travel_date: planner.get('travel_date') || '',
      travellers: travellerCount > 4 ? '5+ travellers' : `${travellerCount} ${travellerCount === 1 ? 'traveller' : 'travellers'}`,
    })
    document.querySelector('#plan')?.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleInquiry(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    setFormBusy(true)
    setFormStatus('')
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    if (payload.website) { setFormStatus('Thank you. Your enquiry has been received.'); setFormBusy(false); return }
    delete payload.website
    payload.phone = `${payload.country_code || ''} ${payload.phone || ''}`.trim()
    delete payload.country_code
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Please try again.')
      setFormStatus('Thanks for getting in touch. Your trip enquiry has been received. Our team will follow up to discuss availability and a tailored quote. This is an enquiry, not a confirmed booking.')
      formElement.reset()
      setTripDefaults({ destination: '', travel_date: '', travellers: '2 travellers' })
    } catch (error) {
      setFormStatus(whatsappNumber ? 'The enquiry service is temporarily unavailable. You can continue through WhatsApp instead.' : 'The enquiry service is temporarily unavailable. Please try again in a moment.')
      const fallback = document.querySelector('#inquiry-whatsapp')
      if (fallback && whatsappNumber) fallback.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`${waMessage(payload.destination || 'Kenya')} My travel date is ${payload.travel_date || 'flexible'}. My phone is ${payload.phone}.` )}`
      console.error(error)
    } finally { setFormBusy(false) }
  }

  function handleNewsletter(event) {
    event.preventDefault()
    setNewsletterStatus('Thanks for your interest. Newsletter signup will be available soon.')
    event.currentTarget.reset()
  }

  return <>
    <div className="announcement"><span>Thoughtfully planned journeys across Kenya &amp; East Africa</span><a href="#plan">Start planning <Arrow /></a></div>
    <header className="site-header">
      <div className="nav-wrap">
        <BrandMark />
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-controls="primary-menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
        <nav id="primary-menu" className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a onClick={() => setMenuOpen(false)} href="/destinations">Destinations</a><a onClick={() => setMenuOpen(false)} href="/tours">Safaris &amp; Tours</a><a onClick={() => setMenuOpen(false)} href="/travel-styles">Travel styles</a><a onClick={() => setMenuOpen(false)} href="/about">Our story</a><a onClick={() => setMenuOpen(false)} href="/contact">Contact</a>
          <a className="button button-dark nav-cta" href="/#plan">Plan my trip <Arrow diagonal /></a>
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
          <div className="hero-actions"><a className="button button-sand" href="#tours">Explore journeys <Arrow /></a><a className="button button-glass" href="#plan">Plan my trip <Arrow diagonal /></a></div>
        </div>
        <div className="hero-note"><span className="note-mark">∞</span><span>Made for the way<br />you want to travel</span></div>
        <div className="hero-index"><span>01</span><span className="index-rule" /><span>KENYA &amp; EAST AFRICA</span></div>
      </section>

      <section className="trip-finder page-width" aria-label="Quick trip planner">
        <div className="finder-intro"><span className="finder-icon">✳</span><div><strong>Where will you go?</strong><span>Let’s find your kind of adventure.</span></div></div>
        <form className="finder-form" onSubmit={handleTripSearch}>
          <label><span>DESTINATION</span><select name="destination"><option>Any destination</option>{destinations.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
          <label><span>WHEN</span><input name="travel_date" aria-label="Preferred travel date" type="date" /></label>
          <label><span>TRAVELLERS</span><select name="travellers" aria-label="Number of travellers">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'traveller' : 'travellers'}</option>)}</select></label>
          <label><span>TRIP STYLE</span><select value={tripType} onChange={(e) => setTripType(e.target.value)}><option>Any experience</option><option>Safari</option><option>Beach</option><option>Adventure</option><option>Family</option><option>Honeymoon</option><option>Luxury</option></select></label>
          <button className="button button-dark finder-submit" type="submit">Find my adventure <Arrow /></button>
        </form>
      </section>

      <section className="destinations section-pad page-width" id="destinations">
        <SectionIntro eyebrow="A LAND OF MANY WORLDS" title={<>Find your somewhere.</>} copy="From wide-open savannah to the calm of the coast, Kenya is full of places that stay with you." link="Explore destinations" href="/destinations" />
        <div className="destination-grid">{destinations.map((destination, index) => <a className={`destination-card destination-card-${index + 1}`} href={`/destinations/${destination.name.toLowerCase().replaceAll(' ', '-')}`} key={destination.name}>
          <img src={photoUrl(destination.image, 900)} alt={`${destination.name} landscape`} loading="lazy" style={{ objectPosition: destination.position }} />
          <span className="destination-count">0{index + 1}</span><div className="destination-copy"><span>{destination.country}</span><h3>{destination.name}</h3><p>{destination.text}</p><span className="circle-arrow"><Arrow diagonal /></span></div>
        </a>)}</div>
      </section>

      <section className="tour-section section-pad" id="tours">
        <div className="page-width"><SectionIntro eyebrow="THE JOURNEY, YOUR WAY" title={<>A few ways to begin.</>} copy="Use these sample journeys as a starting point. We’ll shape the details, pace and inclusions around you." link="Plan a custom trip" href="#plan" />
          <div className="tour-grid">{visibleTrips.map((trip) => <article className="tour-card" key={trip.name}>
            <a className="tour-image" href="/tours" aria-label={`View sample itinerary for ${trip.name}`}><img src={photoUrl(trip.image, 900)} alt={`${trip.place} travel experience`} loading="lazy" /><span className="tour-badge">{trip.type}</span><span className="tour-image-arrow"><Arrow diagonal /></span></a>
            <div className="tour-meta"><span>{trip.days}</span><span className="meta-dot" /> <span>{trip.place}</span></div>
            <h3>{trip.name}</h3><p>{trip.text}</p>
            <div className="tour-card-bottom"><span className="price-label">Tailored quote</span><a className="text-link" href="/tours">View trip <Arrow /></a></div>
          </article>)}</div>
          {visibleTrips.length === 0 && <div className="no-trips">We’re shaping more {tripType.toLowerCase()} journeys. <a href="#plan">Tell us what you have in mind <Arrow /></a></div>}
          <p className="pricing-note">Trip outlines are starting points. Pricing and availability are confirmed in your personalized quotation.</p>
        </div>
      </section>

      <section className="story-section page-width" id="about">
        <div className="story-image-wrap"><img src={photoUrl('photo-1470770841072-f978cf4d019e', 1200)} alt="Sunset settling over a peaceful landscape" loading="lazy" /><span className="story-image-label">A JOURNEY THAT FEELS LIKE YOURS</span><span className="story-stamp">INFINITY<br />KENYA · EAST AFRICA</span></div>
        <div className="story-copy"><span className="eyebrow">YOUR JOURNEY STARTS HERE</span><h2>Travel is more than the places you visit.</h2><p>It’s the landscapes that take your breath away, the people you meet along the way, and the little moments that become your favourite stories.</p><p>Infinity Tours and Travel Agency helps you plan safari, beach, adventure and holiday experiences across Kenya, East Africa and beyond. Tell us what matters to you. We’ll help bring the journey together.</p><a className="text-link" href="/about">Get to know us <Arrow /></a>
          <div className="story-values"><div><span>01</span><strong>Personal planning</strong><p>Built around your interests, schedule and budget.</p></div><div><span>02</span><strong>Local knowledge</strong><p>Practical destination insight at every step.</p></div></div>
        </div>
      </section>

      <section className="styles-section section-pad" id="styles"><div className="page-width"><SectionIntro eyebrow="TRAVEL, YOUR WAY" title={<>What does your journey feel like?</>} copy="Choose a travel style, then let’s make it yours. Every plan can be tailored to the people, pace and moments you care about." />
        <div className="style-grid">{styles.map(([title, text, image], index) => <a href="/travel-styles" className="style-card" key={title}><img src={photoUrl(image, 650)} alt="" loading="lazy"/><span className="style-number">0{index + 1}</span><div><h3>{title}</h3><p>{text}</p><span className="style-arrow"><Arrow diagonal /></span></div></a>)}</div>
      </div></section>

      <section className="promise-section page-width"><div className="promise-title"><span className="eyebrow">THE INFINITY DIFFERENCE</span><h2>Good trips start<br />with a good conversation.</h2><a className="button button-sand" href="#plan">Let’s talk about your trip <Arrow diagonal /></a></div><div className="promise-list">
        {[['01','Personalized experiences','Trips shaped around your interests, schedule and budget.'],['02','Flexible packages','A ready-made starting point or a journey built from scratch.'],['03','Reliable support','Hands-on assistance before and throughout your travels.'],['04','Clear communication','Practical information and a quotation tailored to your plans.']].map(([number, title, text]) => <div className="promise-item" key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div><Arrow diagonal /></div>)}
      </div></section>

      <section className="plan-section section-pad" id="plan"><div className="plan-layout page-width"><div className="plan-intro"><span className="eyebrow">LET’S MAKE A PLAN</span><h2>Tell us where<br />you want to go.</h2><p>Share a few details and we’ll follow up to discuss availability and a trip shaped around you. No obligation, just a good place to start.</p><div className="plan-assurance"><span>✳</span><p><strong>Your plans stay yours.</strong><br />Your details are used to respond to this enquiry. We won’t call it a booking until your itinerary and availability are confirmed.</p></div><a id="inquiry-whatsapp" className="whatsapp-link" href={waLink('Kenya')}><span>◉</span> {whatsappNumber ? 'Prefer WhatsApp? Start a conversation' : 'Prefer WhatsApp? Add the agency number to connect'} <Arrow diagonal /></a></div>
          <form className="inquiry-form" onSubmit={handleInquiry}>
            <div className="form-heading"><span>TRIP ENQUIRY</span><span>01 — 02</span></div>
            <div className="form-grid"><label className="field"><span>YOUR NAME <b>*</b></span><input autoComplete="name" name="name" placeholder="Full name" required minLength="2" /></label><label className="field"><span>EMAIL ADDRESS <b>*</b></span><input autoComplete="email" name="email" type="email" placeholder="you@example.com" required /></label><div className="field"><span>PHONE / WHATSAPP <b>*</b></span><div className="phone-row"><select name="country_code" aria-label="Phone country code"><option value="+254">+254 KE</option><option value="+255">+255 TZ</option><option value="+256">+256 UG</option><option value="+1">+1 US/CA</option><option value="+44">+44 UK</option></select><input autoComplete="tel-national" name="phone" type="tel" placeholder="712 345 678" required /></div></div><label className="field"><span>WHERE TO? <b>*</b></span><select name="destination" required value={tripDefaults.destination} onChange={(event) => setTripDefaults({ ...tripDefaults, destination: event.target.value })}><option value="" disabled>Choose a destination</option>{destinations.map((item) => <option key={item.name}>{item.name}</option>)}{trips.map((trip) => <option key={trip.name}>{trip.name}</option>)}<option>Kenya (multi-stop)</option><option>East Africa (custom)</option><option>Somewhere else</option></select></label><label className="field"><span>TRAVEL DATE</span><input name="travel_date" type="date" value={tripDefaults.travel_date} onChange={(event) => setTripDefaults({ ...tripDefaults, travel_date: event.target.value })} /></label><label className="field"><span>TRAVELLERS</span><select name="travellers" value={tripDefaults.travellers} onChange={(event) => setTripDefaults({ ...tripDefaults, travellers: event.target.value })}><option>1 traveller</option><option>2 travellers</option><option>3 travellers</option><option>4 travellers</option><option>5+ travellers</option></select></label><label className="field field-full"><span>WHAT WOULD MAKE THIS TRIP SPECIAL?</span><textarea name="notes" rows="3" placeholder="Trip style, interests, flexibility, or anything else we should know." maxLength="2000" /></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" /></label></div>
            <label className="checkbox-line"><input type="checkbox" name="date_flexible" value="yes" /><span>My dates are flexible</span></label>
            <label className="checkbox-line consent-line"><input type="checkbox" name="contact_consent" value="yes" required /><span>I agree that Infinity may use these details to respond to my trip enquiry.</span></label>
            <div className="form-submit-row"><button className="button button-dark" type="submit" disabled={formBusy}>{formBusy ? 'Sending…' : 'Send my enquiry'} <Arrow /></button><span>We’ll get back to you to discuss the next steps.</span></div>
            {formStatus && <p className="form-status" role="status">{formStatus}</p>}
          </form>
        </div></section>

      <section className="journal-section section-pad page-width" id="journal"><div className="journal-heading"><div><span className="eyebrow">NOTES FROM THE ROAD</span><h2>A little inspiration<br />for the way ahead.</h2></div><p>Practical ideas and destination inspiration to help you plan your next journey.</p></div><div className="journal-grid">
        <a className="journal-card journal-main" href="#plan"><img src={photoUrl('photo-1516026672322-bc52d61a55d5', 1100)} alt="African wildlife in open country" loading="lazy"/><span className="journal-category">SAFARI NOTES</span><div><span>DESTINATION GUIDE · 5 MIN READ</span><h3>How to begin planning a Kenya safari</h3><p>A few helpful questions to make your first safari plans feel a little easier.</p><Arrow diagonal /></div></a>
        <a className="journal-card" href="#plan"><img src={photoUrl('photo-1500375592092-40eb2168fd21', 800)} alt="Indian Ocean shoreline" loading="lazy"/><div><span>COASTAL ESCAPE · 4 MIN READ</span><h3>Finding your rhythm on the Kenya coast</h3><Arrow diagonal /></div></a>
        <a className="journal-card" href="#plan"><img src={photoUrl('photo-1464822759023-fed622ff2c3b', 800)} alt="Mountain range beneath an open sky" loading="lazy"/><div><span>TRAVEL TIPS · 6 MIN READ</span><h3>What to think about before an outdoor adventure</h3><Arrow diagonal /></div></a>
      </div><p className="editorial-note">Travel guide previews are suggested editorial topics and will be published after review by the Infinity team.</p></section>

      <section className="closing-cta"><img src={photoUrl('photo-1470770841072-f978cf4d019e', 2000)} alt="Wide landscape at the end of the day" loading="lazy"/><div className="closing-overlay"/><div className="closing-content"><span className="eyebrow">THE WORLD IS OPEN</span><h2>Your next adventure<br /><em>starts here.</em></h2><p>Wherever you want to go, let’s make the journey unforgettable.</p><div><a className="button button-sand" href="#plan">Plan my trip <Arrow diagonal /></a><a className="button button-glass" href={waLink('Kenya')}>{whatsappNumber ? 'Chat on WhatsApp' : 'Send an enquiry'} <Arrow diagonal /></a></div></div></section>
    </main>

    <footer className="site-footer" id="footer"><div className="footer-main page-width"><div className="footer-brand"><BrandMark/><p>Thoughtful travel planning, clear communication and memorable experiences across Kenya and East Africa.</p><a className="footer-mail" href="/contact">Enquire about a trip <Arrow diagonal /></a></div><div className="footer-column"><span>EXPLORE</span><a href="/destinations">Destinations</a><a href="/tours">Safaris &amp; Tours</a><a href="/travel-styles">Travel styles</a><a href="/travel-guide">Travel guide</a></div><div className="footer-column"><span>INFINITY</span><a href="/about">Our story</a><a href="/#plan">Plan a trip</a><a href="/contact">Contact</a><a href="/#privacy-summary">Privacy notice <small>Draft</small></a></div><div className="footer-news"><span>FIELD NOTES, OCCASIONALLY</span><p>Travel inspiration and practical ideas, sent with care.</p><form onSubmit={handleNewsletter}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" name="email" type="email" placeholder="Your email address" required/><button aria-label="Subscribe to newsletter"><Arrow /></button></form><small>Newsletter signup is not active yet.</small>{newsletterStatus && <span role="status">{newsletterStatus}</span>}</div></div>
      <details className="privacy-draft page-width" id="privacy-summary"><summary>Read the suggested privacy summary</summary><p>Infinity Tours and Travel Agency uses the contact and trip-preference details submitted in the enquiry form to respond to your request and coordinate travel services you ask for. The form does not request payment card details.</p><p>This summary is draft content. Before launch, the agency must confirm retention periods, service providers, data-subject request channels, and publish its full privacy policy.</p></details>
      <details className="privacy-draft page-width" id="terms-summary"><summary>Terms, cancellation and refund policy (draft)</summary><p>Trip availability, inclusions, exclusions, payment schedules and cancellation terms must be confirmed in the agency’s written quotation and booking terms before payment. A reviewed, complete terms and cancellation policy must be published before launch.</p></details>
      <div className="footer-bottom page-width"><span>© {new Date().getFullYear()} Infinity Tours and Travel Agency</span><span>Explore beyond. Experience more.</span><div><a href="#privacy-summary">Privacy draft</a><a href="#terms-summary">Terms draft</a></div></div>
    </footer>
    <a className="floating-whatsapp" href={waLink('Kenya')} aria-label={whatsappNumber ? 'Chat with Infinity Tours and Travel on WhatsApp' : 'Start a trip enquiry'}><span>◉</span><b>{whatsappNumber ? 'Let’s talk' : 'Plan a trip'}</b></a>
  </>
}

export default App
