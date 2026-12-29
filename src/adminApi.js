import { apiFetch } from './api.js'

export const statusList = ['New', 'Contacted', 'Quotation Sent', 'Confirmed', 'Completed', 'Closed']
export const statusClass = (status) => `lead-status status-${(status || 'New').toLowerCase().replaceAll(' ', '-')}`
export const sessionEndedMessage = 'Sign in to continue.'

export async function readJson(response) {
  const isJson = (response.headers.get('content-type') || '').includes('application/json')
  const body = isJson ? await response.json().catch(() => ({})) : {}
  if (!response.ok) throw new Error(body.error || 'The request could not be completed.')
  // A non-JSON success usually means the request hit the static site instead of the API.
  if (!isJson) throw new Error('The admin service could not be reached. Check that VITE_API_BASE_URL points to the API and rebuild the site.')
  return body
}

export const getJson = (path) => apiFetch(path).then(readJson)

export const sendJson = (path, method, csrf, body) => apiFetch(path, {
  method, headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify(body),
}).then(readJson)

export const formatTime = (value) => new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
export const formatDay = (value) => new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export function dayFromNow(days) {
  const day = new Date()
  day.setDate(day.getDate() + days)
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
}

export function timeSince(value) {
  const hours = Math.floor((Date.now() - new Date(value)) / 3_600_000)
  if (hours < 1) return 'less than an hour ago'
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.floor(hours / 24)
  return `${days} ${days === 1 ? 'day' : 'days'} ago`
}

// Runs now and then once a minute while the page is visible. Returns a function that stops it.
export function repeatWhileVisible(task) {
  task()
  const timer = setInterval(() => { if (!document.hidden) task() }, 60_000)
  return () => clearInterval(timer)
}
