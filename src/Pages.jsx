import { useEffect, useState } from 'react'
import './Pages.css'

const destinations = [
  { slug: 'maasai-mara', name: 'Maasai Mara', tag: 'WILDLIFE & OPEN PLAINS', image: 'photo-1516026672322-bc52d61a55d5', summary: 'The Mara is known for open savannah, abundant wildlife and rewarding game drives.', best: 'Wildlife viewing is possible year-round. The Great Migration moves seasonally, so dates and sightings should be confirmed when planning.', experiences: ['Guided morning and afternoon game drives', 'A stay selected for your budget and preferred setting', 'Optional community and conservancy experiences, subject to availability'], planning: 'Allow at least three days for a focused safari. Travel time, park fees, accommodation and the specific conservancy all affect the itinerary and quotation.' },
  { slug: 'amboseli', name: 'Amboseli', tag: 'ELEPHANTS & KILIMANJARO VIEWS', image: 'photo-1516426122078-c23e76319801', summary: 'Amboseli combines elephant-rich plains, wetlands and broad views toward Mount Kilimanjaro when weather permits.', best: 'Dry seasons often make wildlife easier to spot around water sources. Mountain visibility varies with weather and time of day.', experiences: ['Game drives across the park and surrounding conservancies', 'Birdlife and wetland landscapes', 'A combined safari with Tsavo or Nairobi'], planning: 'Two or more nights give time for drives at different times of day. Kilimanjaro views are never guaranteed, and the exact route depends on your wider trip.' },
  { slug: 'diani-beach', name: 'Diani Beach', tag: 'INDIAN OCEAN COAST', image: 'photo-1500375592092-40eb2168fd21', summary: 'Diani is a relaxed base for white-sand beaches, warm ocean water and coastal excursions.', best: 'Coastal weather is warm through the year, with seasonal rainfall. Sea conditions and activities vary by season.', experiences: ['Beach time and water activities with local operators', 'Optional marine and coastal excursions', 'A safari-and-coast combination'], planning: 'Choose the length of stay around your pace. Confirm transfers, marine park fees and activity availability in the final quotation.' },
  { slug: 'mount-kenya', name: 'Mount Kenya', tag: 'MOUNTAIN & HIGHLAND ADVENTURE', image: 'photo-1464822759023-fed622ff2c3b', summary: 'Mount Kenya offers forest trails, high-altitude scenery and routes for different levels of trekking experience.', best: 'Conditions change with altitude and season. Route choice, acclimatization and qualified mountain support are important.', experiences: ['Guided day walks in lower forest areas', 'Multi-day trekking on a route suited to your experience', 'Highland scenery and nearby cultural landscapes'], planning: 'Trekking requires a realistic fitness plan and time to acclimatize. Route, guide, equipment, park fees and safety arrangements must be agreed in advance.' },
  { slug: 'tsavo', name: 'Tsavo', tag: 'WIDE-OPEN WILDERNESS', image: 'photo-1511497584788-876760111969', summary: 'Tsavo’s vast landscapes and distinct red-earth scenery make it a memorable part of a longer safari.', best: 'Wildlife viewing changes with rainfall and animal movement. A local guide can adapt the drive plan to conditions.', experiences: ['Game drives in Tsavo East or Tsavo West', 'A multi-stop safari connecting Amboseli and the coast', 'Landscape, birdlife and wildlife photography'], planning: 'Tsavo is extensive, so plan around the area you want to explore and the time available. Confirm park access, transfer distances and lodge location.' },
  { slug: 'samburu', name: 'Samburu', tag: 'NORTHERN KENYA', image: 'photo-1518837695005-2083093ee35b', summary: 'Samburu brings together arid northern landscapes, riverine habitats and wildlife distinct from the southern parks.', best: 'Conditions are seasonal in this dry region. Wildlife gathers around water, while roads and river levels can vary.', experiences: ['Guided game drives along river and dry-country habitats', 'Scenery and birdlife of northern Kenya', 'A longer circuit linking central and northern Kenya'], planning: 'Allow enough time for the drive or discuss flight connections. Confirm current access, lodge transfers and any community experiences.' },
]

const tours = [
  { slug: 'maasai-mara-safari', name: '3 Days Maasai Mara Safari', length: '3 days / 2 nights', image: destinations[0].image, intro: 'A short safari outline for travellers who want focused time in the Mara.', days: [['Day 1', 'Travel to the Maasai Mara and settle into your selected accommodation. Depending on arrival time, take an afternoon drive.'], ['Day 2', 'Spend the day on guided game drives, with time for meals and rest at camp or lodge.'], ['Day 3', 'Enjoy a final morning activity if timing allows, then return to your onward destination.']], note: 'Transport, accommodation, meals, park fees and activities are not included in a fixed price here. They are confirmed in a tailored quotation.' },
  { slug: 'amboseli-tsavo', name: '4 Days Amboseli & Tsavo', length: '4 days / 3 nights', image: destinations[1].image, intro: 'A sample route joining elephant country with the varied landscapes of Tsavo.', days: [['Day 1', 'Travel to Amboseli and check in to accommodation selected for your plans.'], ['Day 2', 'Explore Amboseli on guided drives, with time around its plains and wetlands.'], ['Day 3', 'Continue toward Tsavo and enjoy an afternoon drive if timing permits.'], ['Day 4', 'Take a final drive before travelling onward. Route direction can be adjusted around your flights.']], note: 'This outline is indicative. Park fees, lodge selection, transfers and drive time determine the final itinerary and quotation.' },
  { slug: 'kenya-coast-escape', name: '5 Days Kenya Coast Escape', length: '5 days / 4 nights', image: destinations[2].image, intro: 'A flexible coastal stay with room for beach time and optional activities.', days: [['Day 1', 'Arrive on the coast and transfer to your selected stay.'], ['Days 2–4', 'Enjoy unhurried beach days, with optional activities arranged around your interests and sea conditions.'], ['Day 5', 'Check out and transfer to your onward connection.']], note: 'Accommodation, transfers, meals and activities vary by selection and are priced after your dates are known.' },
  { slug: 'kenya-safari-adventure', name: '7 Days Kenya Safari Adventure', length: '7 days / 6 nights', image: destinations[4].image, intro: 'A multi-stop safari starting point that can be adapted to your arrival city and interests.', days: [['Days 1–2', 'Begin with a wildlife destination selected around your travel dates and pace.'], ['Days 3–4', 'Continue to a second landscape, allowing time for guided drives and rest.'], ['Days 5–6', 'Add a third stop or extend time in a favourite area.'], ['Day 7', 'Return to your departure point or continue to the coast.']], note: 'The route shown is a planning framework rather than confirmed inventory. We will confirm seasonal access, travel times and inclusions in a quotation.' },
]

const styles = [
  ['Safari adventures', 'Wildlife, nature and guided game drives.', 'safari'], ['Beach holidays', 'Slow days on the coast with optional ocean activities.', 'beach'], ['Adventure trips', 'Walking, trekking and outdoor experiences planned at a suitable pace.', 'adventure'], ['Family holidays', 'Flexible days, practical transfers and activities for your group.', 'family'], ['Honeymoon escapes', 'A private, unhurried itinerary shaped around your celebration.', 'honeymoon'], ['Luxury travel', 'Accommodation and arrangements selected around your preferences.', 'luxury'],
]

const photo = (id, width = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`

function Header() {
  const [open, setOpen] = useState(false)
  return <>
    <div className="announcement"><span>Thoughtfully planned journeys across Kenya &amp; East Africa</span><a href="/#plan">Start planning <span className="arrow">→</span></a></div>
    <header className="site-header"><div className="nav-wrap">
      <a className="brand" href="/" aria-label="Infinity Tours and Travel Agency home"><span className="brand-symbol">∞</span><span className="brand-name">INFINITY <small>TOURS &amp; TRAVEL AGENCY</small></span></a>
      <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}><span/><span/></button>
      <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        <a href="/destinations" onClick={() => setOpen(false)}>Destinations</a><a href="/tours" onClick={() => setOpen(false)}>Safaris &amp; Tours</a><a href="/travel-styles" onClick={() => setOpen(false)}>Travel styles</a><a href="/about" onClick={() => setOpen(false)}>Our story</a><a href="/contact" onClick={() => setOpen(false)}>Contact</a><a className="button button-dark nav-cta" href="/#plan">Plan my trip <span className="arrow">↗</span></a>
      </nav>
    </div></header>
  </>
}

function Footer() {
  return <footer className="site-footer"><div className="footer-main page-width">
    <div className="footer-brand"><a className="brand" href="/"><span className="brand-symbol">∞</span><span className="brand-name">INFINITY <small>TOURS &amp; TRAVEL AGENCY</small></span></a><p>Thoughtful travel planning, clear communication and memorable experiences across Kenya and East Africa.</p><a className="footer-mail" href="/contact">Enquire about a trip <span className="arrow">↗</span></a></div>
    <div className="footer-column"><span>EXPLORE</span><a href="/destinations">Destinations</a><a href="/tours">Safaris &amp; Tours</a><a href="/travel-styles">Travel styles</a><a href="/travel-guide">Travel guide</a></div>
    <div className="footer-column"><span>INFINITY</span><a href="/about">Our story</a><a href="/#plan">Plan a trip</a><a href="/contact">Contact</a><a href="/#privacy-summary">Privacy notice</a></div>
    <div className="footer-news"><span>PLAN WITH CONFIDENCE</span><p>Tell us your dates and interests. We will help you explore the options.</p><a className="button button-sand" href="/contact">Talk to our team <span className="arrow">→</span></a></div>
  </div><div className="footer-bottom page-width"><span>© {new Date().getFullYear()} Infinity Tours and Travel Agency</span><span>Explore beyond. Experience more.</span><div><a href="/#privacy-summary">Privacy</a><a href="/#terms-summary">Terms</a></div></div></footer>
}

function PageShell({ eyebrow, title, intro, image, children, crumb = 'Explore' }) {
  useEffect(() => {
    document.title = `${title} | Infinity Tours & Travel`
    document.querySelector('meta[name="description"]')?.setAttribute('content', intro)
  }, [title, intro])
  return <><Header/><main>
    <section className="inner-hero" style={{ '--inner-image': `url("${photo(image)}")` }}><div className="page-width inner-hero-copy"><div className="breadcrumbs"><a href="/">Home</a><span>/</span><span>{crumb}</span></div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p></div></section>
    {children}
  </main><Footer/><a className="floating-whatsapp" href="/#plan"><span>◉</span><b>Plan a trip</b></a></>
}

function LinkCard({ href, image, eyebrow, title, text, label = 'Explore' }) {
  return <a className="content-card" href={href}><div className="content-card-image"><img src={photo(image, 850)} alt="" loading="lazy"/></div><div className="content-card-copy"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{text}</p><span className="text-link">{label} <span className="arrow">→</span></span></div></a>
}

function DestinationsPage({ destination }) {
  if (destination) return <PageShell eyebrow={destination.tag} title={destination.name} crumb="Destinations" image={destination.image} intro={destination.summary}>
    <section className="inner-content page-width destination-detail"><div className="detail-main"><span className="eyebrow">A CLOSER LOOK</span><h2>What to expect</h2><p>{destination.summary} Your final experience depends on the season, local conditions, route, accommodation and activities selected.</p><h3>Experiences to consider</h3><ul>{destination.experiences.map((experience) => <li key={experience}>{experience}</li>)}</ul><h3>When to go</h3><p>{destination.best}</p><h3>Planning your stay</h3><p>{destination.planning}</p><a className="button button-dark" href={`/#plan`}>Ask about {destination.name} <span className="arrow">↗</span></a></div><aside className="detail-aside"><span className="eyebrow">MAKE IT YOURS</span><h3>Build a trip around your plans.</h3><p>Share your dates, group size and interests. We will confirm availability and prepare a tailored quotation.</p><a className="text-link" href="/tours">Browse sample journeys <span className="arrow">→</span></a></aside></section>
    <section className="related-section"><div className="page-width"><div className="inner-section-heading"><span className="eyebrow">KEEP EXPLORING</span><h2>More places to discover</h2></div><div className="content-grid content-grid-three">{destinations.filter((item) => item.slug !== destination.slug).slice(0, 3).map((item) => <LinkCard key={item.slug} href={`/destinations/${item.slug}`} image={item.image} eyebrow={item.tag} title={item.name} text={item.summary}/>)}</div></div></section>
  </PageShell>
  return <PageShell eyebrow="KENYA & EAST AFRICA" title="Find your somewhere." image={destinations[0].image} intro="Explore Kenya’s changing landscapes, from classic wildlife country to coastal escapes and northern wilderness. Each destination page shares a starting point for planning; your final itinerary is tailored to your dates and interests.">
    <section className="inner-content page-width"><div className="content-grid content-grid-three">{destinations.map((item) => <LinkCard key={item.slug} href={`/destinations/${item.slug}`} image={item.image} eyebrow={item.tag} title={item.name} text={item.summary} label="Discover this destination"/>)}</div><p className="editorial-note">Travel conditions, park access and activities can change by season. We confirm current details as part of your trip planning.</p></section>
  </PageShell>
}

function ToursPage({ tour }) {
  if (tour) return <PageShell eyebrow={tour.length} title={tour.name} crumb="Safaris & Tours" image={tour.image} intro={tour.intro}>
    <section className="inner-content page-width destination-detail"><div className="detail-main"><span className="eyebrow">SAMPLE ITINERARY</span><h2>A starting point, shaped around you</h2><div className="itinerary-days">{tour.days.map(([day, text]) => <article key={day}><span>{day}</span><p>{text}</p></article>)}</div><h3>What is included?</h3><p>There is no fixed inclusions list or public price for this sample. Accommodation category, transport, meals, guides, park fees and optional activities are confirmed individually in your written quotation.</p><h3>Before you travel</h3><p>{tour.note} Confirm flight times, health requirements and entry rules through the relevant official sources before departure.</p><a className="button button-dark" href="/#plan">Request a tailored quote <span className="arrow">↗</span></a></div><aside className="detail-aside"><span className="eyebrow">YOUR PACE, YOUR PLAN</span><h3>Want to change the route?</h3><p>Adjust the length, accommodation level, start point or destinations around your group and dates.</p><a className="text-link" href="/destinations">Explore destinations <span className="arrow">→</span></a></aside></section>
  </PageShell>
  return <PageShell eyebrow="SAMPLE JOURNEYS" title="A few ways to begin." image={tours[0].image} intro="Use these indicative journeys as a starting point. Routes, dates, accommodation and inclusions are confirmed with you before any booking is made.">
    <section className="inner-content page-width"><div className="content-grid content-grid-two">{tours.map((item) => <LinkCard key={item.slug} href={`/tours/${item.slug}`} image={item.image} eyebrow={item.length} title={item.name} text={item.intro} label="View sample itinerary"/>)}</div><p className="editorial-note">These sample outlines are not live inventory, a confirmed booking or a published price. Request a quotation for current availability and costs.</p></section>
  </PageShell>
}

function StylesPage() {
  return <PageShell eyebrow="TRAVEL, YOUR WAY" title="Choose the feeling. We’ll help with the details." image={destinations[2].image} intro="Your trip can start with a style, a special occasion or simply the amount of time you have. Use these ideas to tell us what matters most.">
    <section className="inner-content page-width"><div className="content-grid content-grid-three">{styles.map(([title, text, slug], index) => <article className="style-detail-card" key={slug}><span className="eyebrow">0{index + 1} / TRAVEL STYLE</span><h2>{title}</h2><p>{text}</p><p>We can discuss pace, accommodation preferences, activities and practical needs before preparing an itinerary. Availability and costs are confirmed in a written quote.</p><a className="text-link" href="/#plan">Plan this kind of trip <span className="arrow">→</span></a></article>)}</div></section>
  </PageShell>
}

function AboutPage() {
  return <PageShell eyebrow="YOUR JOURNEY STARTS HERE" title="Travel is more than the places you visit." image="photo-1470770841072-f978cf4d019e" intro="It is the landscapes, the people you meet and the small moments that become your favourite stories. We help travellers shape journeys across Kenya and East Africa.">
    <section className="inner-content page-width about-content"><div><span className="eyebrow">HOW WE PLAN</span><h2>Good trips start with a good conversation.</h2><p>Every traveller arrives with different priorities. We begin by listening to your dates, group, travel style and budget, then work through destinations and practical details with you.</p><p>Our website shares sample routes and destination inspiration. A trip is only confirmed after availability, written itinerary, inclusions and terms have been agreed directly with the agency.</p></div><div className="about-values"><article><span>01</span><h3>Personal planning</h3><p>Built around your interests, schedule and budget.</p></article><article><span>02</span><h3>Local perspective</h3><p>Practical destination conversations to help you compare options.</p></article><article><span>03</span><h3>Clear next steps</h3><p>A tailored written quotation before you decide whether to book.</p></article></div></section><section className="about-cta"><div className="page-width"><span className="eyebrow">LET’S START WITH YOUR IDEA</span><h2>Where would you like to go?</h2><a className="button button-sand" href="/contact">Talk to us <span className="arrow">↗</span></a></div></section>
  </PageShell>
}

function ContactPage() {
  return <PageShell eyebrow="WE’RE HERE TO HELP" title="Tell us what you’re dreaming about." image={destinations[0].image} intro="Share a few details about the trip you have in mind. The enquiry form will help us understand your plans so we can discuss availability and a tailored quote.">
    <section className="inner-content page-width contact-content"><div><span className="eyebrow">A USEFUL FIRST MESSAGE</span><h2>What to include</h2><p>Dates or date flexibility, the number of travellers, destinations you are considering, and the kind of experience you want are all helpful. You do not need to have every detail decided.</p><div className="contact-note"><strong>Not a booking confirmation</strong><p>Submitting an enquiry does not reserve travel or confirm availability. We will discuss the details and send a quotation for your review.</p></div><p className="contact-detail-note">Official phone, WhatsApp, email and office details will appear here once confirmed by the agency.</p></div><aside className="contact-panel"><span className="eyebrow">START PLANNING</span><h2>Ready when you are.</h2><p>Use the trip form to send your preferences securely.</p><a className="button button-dark" href="/#plan">Open trip enquiry form <span className="arrow">↗</span></a></aside></section>
  </PageShell>
}

function GuidePage() {
  const guides = [
    ['Choosing a Kenya safari destination', 'Think about travel time, landscapes, wildlife interests and how many nights you can spend in each area.', destinations[0].image, '/destinations'],
    ['Planning a safari and beach trip', 'Allow enough time for transfers and consider how you want to balance guided activities with rest.', destinations[2].image, '/tours'],
    ['What to share when requesting a quote', 'Dates, traveller ages, interests and accommodation preferences help make a proposed itinerary more useful.', destinations[3].image, '/contact'],
  ]
  return <PageShell eyebrow="TRAVEL NOTES" title="A little context for planning well." image={destinations[4].image} intro="A useful trip begins with good questions. These short planning notes help you decide what to explore before requesting a tailored itinerary.">
    <section className="inner-content page-width"><div className="guide-grid">{guides.map(([title, text, image, href]) => <article className="guide-article" key={title}><div className="guide-image"><img src={photo(image, 900)} alt="" loading="lazy"/></div><span className="eyebrow">PLANNING NOTE</span><h2>{title}</h2><p>{text}</p><a className="text-link" href={href}>Continue planning <span className="arrow">→</span></a></article>)}</div><p className="editorial-note">These are general planning pointers, not current park, immigration, health or transport advice. Confirm requirements with relevant official providers before travel.</p></section>
  </PageShell>
}

function NotFoundPage() {
  return <PageShell eyebrow="PAGE NOT FOUND" title="Let’s get you back on the journey." image={destinations[0].image} intro="We couldn’t find that page. Explore destinations or browse sample journeys instead."><section className="inner-content page-width not-found-actions"><a className="button button-dark" href="/destinations">Explore destinations</a><a className="button button-sand" href="/tours">Browse sample tours</a></section></PageShell>
}

export default function Pages() {
  const parts = window.location.pathname.split('/').filter(Boolean)
  if (parts[0] === 'destinations') return <DestinationsPage destination={destinations.find((item) => item.slug === parts[1])}/>
  if (parts[0] === 'tours') return <ToursPage tour={tours.find((item) => item.slug === parts[1])}/>
  if (parts[0] === 'travel-styles' && parts.length === 1) return <StylesPage/>
  if (parts[0] === 'about' && parts.length === 1) return <AboutPage/>
  if (parts[0] === 'contact' && parts.length === 1) return <ContactPage/>
  if (parts[0] === 'travel-guide' && parts.length === 1) return <GuidePage/>
  return <NotFoundPage/>
}
