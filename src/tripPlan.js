export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const money = (amount) => `$${Number(amount).toLocaleString('en-US')}`

export const plannerLink = (trip) => `/trip-planner?plan=${encodeURIComponent(JSON.stringify(trip))}`

// Opens the enquiry form with the estimate already written into the notes.
export function enquiryLink(estimate, names) {
  const { trip } = estimate
  const travellers = estimate.travellers > 4 ? '5+ travellers' : `${estimate.travellers} ${estimate.travellers === 1 ? 'traveller' : 'travellers'}`
  const notes = [
    `Trip planner estimate: ${money(estimate.total)} total, ${money(estimate.per_person)} per person.`,
    `Route: ${trip.stops.map((stop) => `${names[stop.destination] || stop.destination} (${stop.nights} ${stop.nights === 1 ? 'night' : 'nights'})`).join(', ')}.`,
    `${trip.adults} adults, ${trip.children} children. ${trip.month ? months[trip.month - 1] : 'Month not decided'}. Comfort: ${trip.comfort}. Transport: ${trip.transport}.`,
    trip.experiences.length ? `Extras: ${trip.experiences.map((key) => key.replaceAll('-', ' ')).join(', ')}.` : '',
  ].filter(Boolean).join(' ')
  const destination = trip.stops.length === 1 ? names[trip.stops[0].destination] : ''
  return `/enquire?${new URLSearchParams({ destination: destination || 'Kenya (multi-stop)', travellers, notes })}`
}

export async function readResult(response) {
  const body = await response.json().catch(() => null)
  if (!response.ok || !body) throw new Error(body?.error || 'The service could not be reached. Please try again in a moment.')
  return body
}
