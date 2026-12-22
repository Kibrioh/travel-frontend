import { useState } from 'react'
import { apiFetch } from './api.js'
import { whatsappNumber } from './siteConfig.jsx'
import { phoneCountries, formatDialCode } from './phoneCountries.js'
import { WhatsAppIcon } from './SocialIcons.jsx'

const waMessage = (destination, date, phone) => `Hello Infinity Tours and Travel Agency. I would like to enquire about a trip to ${destination || 'Kenya'}. My travel date is ${date || 'flexible'}. My phone is ${phone || 'not provided'}.`

function Arrow() {
  return <span aria-hidden="true" className="arrow">→</span>
}

function travellerLabel(value) {
  const count = Number(value)
  if (!Number.isFinite(count) || count < 1) return value || '2 travellers'
  return count > 4 ? '5+ travellers' : `${count} ${count === 1 ? 'traveller' : 'travellers'}`
}

export default function TripEnquirySection({ destinations, trips, initialDestination = '', initialTravelDate = '', initialTravellers = '2 travellers', initialNotes = '' }) {
  const [tripDefaults, setTripDefaults] = useState({
    destination: initialDestination,
    travel_date: initialTravelDate,
    travellers: travellerLabel(initialTravellers),
  })
  const [formStatus, setFormStatus] = useState('')
  const [formBusy, setFormBusy] = useState(false)
  const [whatsappText, setWhatsappText] = useState('')

  async function handleInquiry(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    setFormBusy(true)
    setFormStatus('')
    const payload = Object.fromEntries(new FormData(formElement).entries())
    if (payload.website) {
      setFormStatus('Thank you. Your enquiry has been received.')
      setFormBusy(false)
      return
    }
    delete payload.website
    payload.phone = `${payload.country_code || ''} ${payload.phone || ''}`.trim()
    delete payload.country_code
    try {
      const response = await apiFetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Please try again.')
      setFormStatus('Thanks for getting in touch. Your trip enquiry has been received. Our team will follow up to discuss availability and a tailored quote. This is an enquiry, not a confirmed booking.')
      formElement.reset()
      setTripDefaults({ destination: '', travel_date: '', travellers: '2 travellers' })
    } catch (error) {
      setFormStatus(whatsappNumber ? 'The enquiry service is temporarily unavailable. You can continue through WhatsApp instead.' : 'The enquiry service is temporarily unavailable. Please try again in a moment.')
      setWhatsappText(waMessage(payload.destination, payload.travel_date, payload.phone))
      console.error(error)
    } finally {
      setFormBusy(false)
    }
  }

  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText || waMessage('Kenya', '', ''))}`
    : null

  return <section className="plan-section section-pad">
    <div className="plan-layout page-width">
      <div className="plan-intro">
        <span className="eyebrow">LET’S MAKE A PLAN</span>
        <h2>Tell us where<br />you want to go.</h2>
        <p>Share a few details and we’ll follow up to discuss availability and a trip shaped around you. No obligation, just a good place to start.</p>
        <div className="plan-assurance"><span>✳</span><p><strong>Your plans stay yours.</strong><br />Your details are used to respond to this enquiry. We won’t call it a booking until your itinerary and availability are confirmed.</p></div>
        {whatsappHref && <a className="whatsapp-link" href={whatsappHref} target="_blank" rel="noreferrer"><WhatsAppIcon/> Prefer WhatsApp? Start a conversation <span className="arrow">↗</span></a>}
      </div>
      <form className="inquiry-form" onSubmit={handleInquiry}>
        <div className="form-heading"><span>TRIP ENQUIRY</span><span>01 — 02</span></div>
        <div className="form-grid">
          <label className="field"><span>YOUR NAME <b>*</b></span><input autoComplete="name" name="name" placeholder="Full name" required minLength="2" /></label>
          <label className="field"><span>EMAIL ADDRESS <b>*</b></span><input autoComplete="email" name="email" type="email" placeholder="you@example.com" required /></label>
          <div className="field"><span>PHONE / WHATSAPP <b>*</b></span><div className="phone-row"><select name="country_code" aria-label="Country calling code" defaultValue="+254">{phoneCountries.map(({ name, dialCode }) => <option key={`${name}-${dialCode}`} value={dialCode}>{name} ({formatDialCode(dialCode)})</option>)}</select><input autoComplete="tel-national" name="phone" type="tel" placeholder="Phone number" required /></div></div>
          <label className="field"><span>WHERE TO? <b>*</b></span><select name="destination" required value={tripDefaults.destination} onChange={(event) => setTripDefaults({ ...tripDefaults, destination: event.target.value })}><option value="" disabled>Choose a destination</option>{destinations.map((item) => <option key={item}>{item}</option>)}{trips.map((trip) => <option key={trip}>{trip}</option>)}<option>Kenya (multi-stop)</option><option>East Africa (custom)</option><option>Somewhere else</option></select></label>
          <label className="field"><span>TRAVEL DATE</span><input name="travel_date" type="date" value={tripDefaults.travel_date} onChange={(event) => setTripDefaults({ ...tripDefaults, travel_date: event.target.value })} /></label>
          <label className="field"><span>TRAVELLERS</span><select name="travellers" value={tripDefaults.travellers} onChange={(event) => setTripDefaults({ ...tripDefaults, travellers: event.target.value })}><option>1 traveller</option><option>2 travellers</option><option>3 travellers</option><option>4 travellers</option><option>5+ travellers</option></select></label>
          <label className="field field-full"><span>WHAT WOULD MAKE THIS TRIP SPECIAL?</span><textarea name="notes" rows="3" placeholder="Trip style, interests, flexibility, or anything else we should know." maxLength="2000" defaultValue={initialNotes} /></label>
          <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" /></label>
        </div>
        <label className="checkbox-line"><input type="checkbox" name="date_flexible" value="yes" /><span>My dates are flexible</span></label>
        <label className="checkbox-line consent-line"><input type="checkbox" name="contact_consent" value="yes" required /><span>I agree that Infinity may use these details to respond to my trip enquiry.</span></label>
        <div className="form-submit-row"><button className="button button-dark" type="submit" disabled={formBusy}>{formBusy ? 'Sending…' : 'Send my enquiry'} <Arrow /></button><span>We’ll get back to you to discuss the next steps.</span></div>
        {formStatus && <p className="form-status" role="status">{formStatus}</p>}
      </form>
    </div>
  </section>
}
