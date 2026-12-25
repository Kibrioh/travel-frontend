import { useEffect, useState } from 'react'
import './TripPlanner.css'
import { apiFetch } from './api.js'
import { enquiryLink, money, months, readResult } from './tripPlan.js'

const startingTrip = { stops: [{ destination: 'maasai-mara', nights: 3 }], adults: 2, children: 0, month: 0, comfort: 'midrange', transport: 'road', experiences: [] }

function tripFromLink() {
  try {
    const plan = JSON.parse(new URLSearchParams(window.location.search).get('plan'))
    if (Array.isArray(plan?.stops) && plan.stops.length && plan.stops.every((stop) => stop?.destination) && Array.isArray(plan.experiences)) return { ...startingTrip, ...plan }
  } catch { /* Ignore a damaged link and start fresh. */ }
  return startingTrip
}

function Stepper({ label, value, min, max, onChange }) {
  return <div className="stepper"><span>{label}</span><div>
    <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
    <output aria-live="polite" aria-label={label}>{value}</output>
    <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
  </div></div>
}

function Choices({ legend, name, options, value, onChange }) {
  return <fieldset className="choices"><legend>{legend}</legend><div>{options.map((option) => <label key={option.id} className={value === option.id ? 'is-chosen' : ''}><input type="radio" name={name} checked={value === option.id} onChange={() => onChange(option.id)} />{option.label}</label>)}</div></fieldset>
}

export default function TripPlanner() {
  const [options, setOptions] = useState(null)
  const [trip, setTrip] = useState(tripFromLink)
  const [estimate, setEstimate] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [saved, setSaved] = useState([])

  useEffect(() => {
    let active = true
    apiFetch('/api/trip-options').then(readResult).then((result) => { if (active) { setOptions(result); setError('') } }).catch(() => { if (active) setError('The planner could not load. Please try again in a moment.') })
    return () => { active = false }
  }, [attempt])

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      apiFetch('/api/estimate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(trip), signal: controller.signal })
        .then(readResult)
        .then((result) => { setEstimate(result); setError('') })
        .catch((requestError) => { if (requestError.name !== 'AbortError') { setEstimate(null); setError(requestError.message) } })
    }, 250)
    return () => { clearTimeout(timer); controller.abort() }
  }, [trip, attempt])

  if (!options) return <section className="inner-content page-width planner-loading" role="status">
    {error ? <><p>{error}</p><button className="button button-dark" type="button" onClick={() => { setError(''); setAttempt(attempt + 1) }}>Try again</button></> : <p>Loading the trip planner. This can take up to a minute the first time.</p>}
  </section>

  const names = Object.fromEntries(options.destinations.map((item) => [item.id, item.label]))
  const available = (experience, stops) => experience.stops.some((slug) => stops.some((stop) => stop.destination === slug))
  const change = (updates) => setTrip((current) => ({ ...current, ...updates }))
  // Removing a stop also removes extras that are only possible there.
  const changeStops = (stops) => setTrip((current) => ({ ...current, stops, experiences: current.experiences.filter((key) => { const item = options.experiences.find(({ id }) => id === key); return item && available(item, stops) }) }))
  const editStop = (index, updates) => changeStops(trip.stops.map((stop, position) => position === index ? { ...stop, ...updates } : stop))
  const addStop = () => changeStops([...trip.stops, { destination: (options.destinations.find(({ id }) => !trip.stops.some((stop) => stop.destination === id)) || options.destinations[0]).id, nights: 2 }])
  const summary = (item) => item.trip.stops.map((stop) => `${names[stop.destination]} ×${stop.nights}`).join(', ')

  return <section className="inner-content page-width">
    <div className="planner">
      <form className="planner-form" onSubmit={(event) => event.preventDefault()}>
        <h2>Build your trip</h2>
        <fieldset className="planner-stops"><legend>Where to, and for how long?</legend>
          {trip.stops.map((stop, index) => <div className="planner-stop" key={index}>
            <span aria-hidden="true">{index + 1}</span>
            <select aria-label={`Stop ${index + 1}`} value={stop.destination} onChange={(event) => editStop(index, { destination: event.target.value })}>{options.destinations.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
            <Stepper label="Nights" value={stop.nights} min={1} max={14} onChange={(nights) => editStop(index, { nights })} />
            {trip.stops.length > 1 && <button className="planner-remove" type="button" aria-label={`Remove ${names[stop.destination]}`} onClick={() => changeStops(trip.stops.filter((_, position) => position !== index))}>×</button>}
          </div>)}
          {trip.stops.length < options.max_stops && <button className="planner-add" type="button" onClick={addStop}>+ Add another place</button>}
        </fieldset>
        <div className="planner-row">
          <Stepper label="Adults" value={trip.adults} min={1} max={20} onChange={(adults) => change({ adults })} />
          <Stepper label="Children" value={trip.children} min={0} max={12} onChange={(children) => change({ children })} />
          <label className="planner-month"><span>Travel month</span><select value={trip.month} onChange={(event) => change({ month: Number(event.target.value) })}><option value={0}>Not sure yet</option>{months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}</select></label>
        </div>
        <Choices legend="Comfort level" name="comfort" options={options.comfort} value={trip.comfort} onChange={(comfort) => change({ comfort })} />
        <Choices legend="Getting around" name="transport" options={options.transport} value={trip.transport} onChange={(transport) => change({ transport })} />
        <fieldset className="choices"><legend>Add experiences</legend><div>{options.experiences.map((item) => {
          const possible = available(item, trip.stops)
          const chosen = trip.experiences.includes(item.id)
          return <label key={item.id} className={chosen ? 'is-chosen' : possible ? '' : 'is-unavailable'}><input type="checkbox" checked={chosen} disabled={!possible} onChange={() => change({ experiences: chosen ? trip.experiences.filter((key) => key !== item.id) : [...trip.experiences, item.id] })} /><span>{item.label}{!possible && <small>Needs {item.stops.map((slug) => names[slug]).join(' or ')}</small>}</span></label>
        })}</div></fieldset>
      </form>

      <aside className="planner-result" aria-live="polite">
        <span className="eyebrow">ESTIMATED COST</span>
        {error && <p className="planner-error">{error}</p>}
        {!error && !estimate && <p>Working out your estimate…</p>}
        {estimate && <>
          <p className="planner-total"><strong>{money(estimate.total)}</strong><span>{money(estimate.per_person)} per person · {estimate.nights} {estimate.nights === 1 ? 'night' : 'nights'}</span></p>
          <ul>{estimate.lines.map((line, index) => <li key={index}><span>{line.label}<small>{line.detail}</small></span><b>{money(line.amount)}</b></li>)}</ul>
          {estimate.notes.map((note) => <p className="planner-note" key={note}>{note}</p>)}
          <p className="planner-note">Not included: {estimate.excluded}</p>
          <p className="planner-note"><strong>{estimate.disclaimer}</strong></p>
          <a className="button button-sand" href={enquiryLink(estimate, names)}>Send as an enquiry <span aria-hidden="true" className="arrow">↗</span></a>
          <button className="planner-save" type="button" disabled={saved.length >= 3} onClick={() => setSaved([...saved, estimate])}>{saved.length >= 3 ? 'Three trips saved to compare' : 'Save to compare'}</button>
        </>}
      </aside>
    </div>
    {saved.length > 0 && <div className="planner-compare"><h2>Compare your trips</h2><div>{saved.map((item, index) => <article key={index}>
      <h3>Option {index + 1}</h3><p className="compare-total">{money(item.total)}</p><p>{money(item.per_person)} per person</p>
      <p>{summary(item)}</p><p>{options.comfort.find(({ id }) => id === item.trip.comfort)?.label}, {item.trip.transport === 'air' ? 'by air' : 'by road'}, {item.travellers} {item.travellers === 1 ? 'traveller' : 'travellers'}</p>
      <p>{item.trip.experiences.map((key) => options.experiences.find(({ id }) => id === key)?.label).join(', ') || 'No added experiences'}</p>
      <div><button type="button" onClick={() => { setTrip(item.trip); window.scrollTo({ top: 300 }) }}>Edit this trip</button><button type="button" onClick={() => setSaved(saved.filter((_, position) => position !== index))}>Remove</button></div>
    </article>)}</div></div>}
  </section>
}
