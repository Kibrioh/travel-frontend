import './ExtraPages.css'

const arrow = (glyph = '→') => <span aria-hidden="true" className="arrow">{glyph}</span>

const bookingSteps = [
  ['Set your dates and nights', 'Decide how many nights you have, then how many places you want to sleep in. Two or three nights per stop leaves room for several drives and avoids packing every morning.'],
  ['Choose the location first', 'Check whether a property is inside a park, on its edge or in a conservancy. This affects gate times, drive distances, park fees and whether activities such as night drives are possible.'],
  ['Pick a type of stay and comfort level', 'Compare the options below and give us a budget range per person per night. Tell us which matters most: location, room comfort, food, a pool or privacy.'],
  ['Tell us how you will share rooms', 'List the number of adults, each child’s age, and who shares with whom. Ask for double, twin, triple, family or interconnecting rooms at this stage, because safari camps often have few of each.'],
  ['Choose a meal plan', 'Full board suits most safari stays because there are few places to eat nearby. Bed and breakfast or half board can work better in towns and at the coast.'],
  ['Review the written quotation', 'Check the property name, room type, nights, meal plan, taxes, park or conservancy fees, child rates, and the payment and cancellation terms.'],
  ['Pay only after written confirmation of terms', 'Rooms are not held by an enquiry. Once you accept the quotation, follow the payment instructions in it and keep the written booking confirmation with you.'],
]

const stayTypes = [
  ['Safari lodges', 'Permanent buildings with rooms or cottages, a restaurant and often a pool.', 'Families, first safaris and travellers who want solid walls and more facilities.'],
  ['Tented camps', 'Large canvas tents with proper beds and usually a private bathroom. Many are permanent, and some are very comfortable.', 'Travellers who want to hear the bush at night without giving up a real bed.'],
  ['Mobile and seasonal camps', 'Simpler camps set up for part of the year, often close to seasonal wildlife. Showers may be bucket-style and power limited.', 'Return visitors and photographers who put location ahead of facilities.'],
  ['Budget camps and campsites', 'Basic tents or shared facilities, sometimes outside the park gate.', 'Groups and travellers keeping costs down who do not mind simple bathrooms.'],
  ['Beach resorts and hotels', 'Larger coastal properties with pools, restaurants and activities on site.', 'Families and couples adding a few restful days after a safari.'],
  ['Villas, cottages and homestays', 'A private house or a hosted stay, sometimes with a cook or housekeeper.', 'Groups, longer stays and travellers who want privacy or time with local hosts.'],
]

const mealPlans = [
  ['Room only (RO)', 'The room without meals.', 'City stops and late arrivals'],
  ['Bed & breakfast (BB)', 'The room and breakfast.', 'Nairobi and coastal towns'],
  ['Half board (HB)', 'Breakfast and one main meal, usually dinner.', 'Coast stays with days out'],
  ['Full board (FB)', 'Breakfast, lunch and dinner. Drinks are usually extra.', 'Most safari lodges and camps'],
  ['All inclusive (AI)', 'All meals and selected drinks. Some camps also include activities.', 'Beach resorts and some safari camps'],
]

const areas = [
  ['Maasai Mara', 'maasai-mara', 'Choose between the reserve and the surrounding conservancies. Conservancies may allow night drives and walks; staying near a gate can cost less but adds driving.'],
  ['Amboseli', 'amboseli', 'Stays inside or close to the park shorten early drives. If a Kilimanjaro view matters, ask which rooms face the mountain. Cloud often hides it.'],
  ['Tsavo', 'tsavo', 'Tsavo East and Tsavo West are separate and very large. Pick the property to match your route, especially if you continue to the coast.'],
  ['Samburu', 'samburu', 'Many properties sit near the river. It is hot during the day, so ask about shade, fans, a pool and how the area is affected by rain.'],
  ['Diani Beach', 'diani-beach', 'Check whether the property is directly on the beach or a short walk away, and which meals and activities are included.'],
  ['Mount Kenya', 'mount-kenya', 'Nights are cold. Ask about heating and hot water, and for treks confirm whether you sleep in mountain huts or tents.'],
]

const arrivalNotes = [
  ['Before you travel', ['Save the property name, phone number and your booking confirmation offline', 'Send dietary, medical, mobility and celebration requests before arrival', 'Tell us your arrival time, especially if you may reach a park gate late in the day']],
  ['Checking in', ['Carry a passport or national ID for each guest', 'Check-in is commonly in the early afternoon and check-out in the morning; confirm the times for each property', 'Ask about early check-in or a day room if your flight times do not match']],
  ['During your stay', ['Ask when power, hot water and Wi-Fi are available, as remote camps may limit them', 'In unfenced camps, wait for staff to walk with you after dark', 'Keep food out of tents, keep doors or zips closed, and never feed monkeys or other wildlife']],
  ['What to pack', ['Warm layers for early mornings, a hat, sunscreen and insect repellent', 'A torch, a power bank and a UK-style three-pin (type G) adapter', 'A reusable bottle; Kenya bans plastic carrier bags, and single-use plastics are not allowed in protected areas']],
]

export function AccommodationContent() {
  return <>
    <section className="inner-content page-width">
      <div className="guide-lead"><span className="eyebrow">STEP BY STEP</span><h2>How to choose and book your stay</h2><p>Work through these steps in order. You can send us an enquiry at any point, and we will help with the parts you have not decided.</p></div>
      <ol className="stay-steps">{bookingSteps.map(([title, text], index) => <li key={title}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>

      <div className="stay-block"><div className="inner-section-heading"><span className="eyebrow">TYPES OF STAY</span><h2>Find the right kind of place</h2></div>
        <div className="content-grid content-grid-three">{stayTypes.map(([title, text, fit]) => <article className="style-detail-card stay-card" key={title}><h3>{title}</h3><p>{text}</p><dl><div><dt>Good for</dt><dd>{fit}</dd></div></dl></article>)}</div></div>

      <div className="stay-block"><div className="inner-section-heading"><span className="eyebrow">MEAL PLANS</span><h2>Know what the rate covers</h2></div>
        <div className="stay-table-wrap" role="region" aria-label="Meal plans" tabIndex="0"><table className="stay-table"><thead><tr><th scope="col">Plan</th><th scope="col">What it normally includes</th><th scope="col">Often suits</th></tr></thead><tbody>{mealPlans.map(([plan, text, fit]) => <tr key={plan}><th scope="row">{plan}</th><td>{text}</td><td>{fit}</td></tr>)}</tbody></table></div>
        <p className="editorial-note">Properties define their plans differently. Check drinks, park fees, game drives, laundry and tips in your quotation.</p></div>
    </section>

    <section className="related-section"><div className="page-width"><div className="inner-section-heading"><span className="eyebrow">WHERE TO STAY</span><h2>What to ask for in each area</h2></div>
      <div className="guide-topic-grid stay-areas">{areas.map(([name, slug, text]) => <article key={slug}><h3>{name}</h3><p>{text}</p><a className="text-link" href={`/destinations/${slug}`}>About {name} {arrow()}</a></article>)}</div></div></section>

    <section className="inner-content page-width">
      <div className="inner-section-heading"><span className="eyebrow">YOUR STAY</span><h2>From packing to check-out</h2></div>
      <div className="guide-topic-grid stay-notes">{arrivalNotes.map(([title, items]) => <article key={title}><h3>{title}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}</div>
      <div className="guide-note"><strong>Confirm details for your dates.</strong><p>Facilities, rates, opening seasons and rules differ by property and can change. Your written quotation and booking confirmation are what apply to your trip.</p></div>
      <div className="style-help"><div><span className="eyebrow">NEED A SHORTLIST?</span><h2>Tell us how you like to stay.</h2><p>Send your dates, room needs, meal plan and budget range, and we will suggest places that fit.</p></div><a className="button button-dark" href="/enquire?trip_style=Accommodation%20advice">Ask about accommodation {arrow('↗')}</a></div>
    </section>
  </>
}

export function ExperienceContent({ experience, others }) {
  return <section className="inner-content page-width destination-detail"><div className="detail-main">
    <span className="eyebrow">THE EXPERIENCE</span><h2>What it is like</h2><p>{experience.about}</p>
    <div className="destination-facts"><div><span>TIME NEEDED</span><strong>{experience.time}</strong></div><div><span>GOOD FIT FOR</span><strong>{experience.fit}</strong></div></div>
    <h3>Where it is possible</h3><p>{experience.where}</p>
    <h3>What to expect</h3><ul>{experience.expect.map((item) => <li key={item}>{item}</li>)}</ul>
    <h3>What to bring</h3><ul>{experience.bring.map((item) => <li key={item}>{item}</li>)}</ul>
    <h3>What to confirm before booking</h3><p>{experience.confirm}</p>
    <p className="editorial-note">Availability, operators, prices and rules are confirmed for your dates in a written quotation.</p>
    <a className="button button-dark" href={`/enquire?trip_style=${encodeURIComponent(experience.name)}`}>Ask about {experience.name.toLowerCase()} {arrow('↗')}</a>
  </div><aside className="detail-aside"><span className="eyebrow">MORE WAYS TO EXPLORE</span><h3>Combine it with your safari.</h3><p>These experiences work best as part of a wider route, planned around where you stay.</p>
    {others.map((item) => <a className="text-link" key={item.slug} href={`/safaris/${item.slug}`}>{item.name} {arrow()}</a>)}<a className="text-link" href="/tours">Browse sample journeys {arrow()}</a><a className="text-link" href="/accommodation">Accommodation guide {arrow()}</a></aside></section>
}
