import { useEffect, useRef, useState } from 'react'
import './ChatWidget.css'
import { apiFetch } from './api.js'
import { enquiryLink, money, plannerLink, readResult } from './tripPlan.js'

const storageKey = 'infinity-chat'
const names = { 'maasai-mara': 'Maasai Mara', amboseli: 'Amboseli', tsavo: 'Tsavo', samburu: 'Samburu', 'mount-kenya': 'Mount Kenya', 'diani-beach': 'Diani Beach' }
const starters = ['What would 3 nights in the Maasai Mara cost for 2 adults?', 'Compare a road safari with an air safari', 'Which trip suits a family with young children?']

// The chat is kept for this browser tab only, so it survives moving between pages.
function savedChat() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey))
    return Array.isArray(saved) ? saved : []
  } catch { return [] }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(savedChat)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const launcherRef = useRef(null)

  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(messages)) } catch { /* The chat still works without storage. */ }
  }, [messages])
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])
  useEffect(() => { if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight }, [open, messages, busy, error])

  const close = () => { setOpen(false); launcherRef.current?.focus() }

  async function send(text) {
    const content = text.trim()
    if (!content || busy) return
    const next = [...messages, { role: 'user', content }]
    setMessages(next)
    setDraft('')
    setError('')
    setBusy(true)
    try {
      const response = await apiFetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-12).map((item) => ({ role: item.role, content: item.content.slice(0, 1800) })) }),
      })
      const result = await readResult(response)
      setMessages([...next, { role: 'assistant', content: result.reply, estimates: result.estimates }])
    } catch (requestError) {
      // Put the question back so it can be sent again.
      setMessages(messages)
      setDraft(content)
      setError(requestError instanceof TypeError ? 'The assistant could not be reached. Check your connection and try again.' : requestError.message)
    } finally { setBusy(false) }
  }

  return <>
    {open && <section className="chat-panel" role="dialog" aria-label="Trip assistant" onKeyDown={(event) => { if (event.key === 'Escape') close() }}>
      <header><div><strong>Trip assistant</strong><span>AI assistant for ideas and cost estimates</span></div><button type="button" aria-label="Close chat" onClick={close}>×</button></header>
      <div className="chat-list" ref={listRef} role="log" aria-live="polite">
        <p className="chat-message from-assistant">Jambo! I can suggest places, combine experiences and estimate the cost. What kind of trip are you thinking about?</p>
        {messages.length === 0 && !busy && <div className="chat-starters">{starters.map((text) => <button type="button" key={text} onClick={() => void send(text)}>{text}</button>)}</div>}
        {messages.map((item, index) => <div className="chat-turn" key={index}>
          <p className={`chat-message from-${item.role}`}>{item.content}</p>
          {item.estimates?.map((estimate, position) => <div className="chat-estimate" key={position}>
            <span>{estimate.trip.stops.map((stop) => `${names[stop.destination]} ×${stop.nights}`).join(', ')}, {estimate.trip.transport === 'air' ? 'by air' : 'by road'}</span>
            <strong>{money(estimate.total)}</strong><small>{money(estimate.per_person)} per person, estimate only</small>
            <details><summary>See the breakdown</summary><ul>{estimate.lines.map((line, row) => <li key={row}><span>{line.label}</span><b>{money(line.amount)}</b></li>)}</ul></details>
            <div><a href={plannerLink(estimate.trip)}>Adjust this trip</a><a href={enquiryLink(estimate, names)}>Send as an enquiry</a></div>
          </div>)}
        </div>)}
        {busy && <p className="chat-message from-assistant chat-busy" role="status">Thinking…</p>}
        {error && <div className="chat-error" role="alert"><p>{error}</p><a href="/trip-planner">Use the trip planner</a><a href="/enquire">Contact the team</a></div>}
      </div>
      <form onSubmit={(event) => { event.preventDefault(); void send(draft) }}>
        <textarea ref={inputRef} rows="2" maxLength="1000" aria-label="Your message" placeholder="Ask about a trip" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(draft) } }} />
        <button type="submit" disabled={busy || !draft.trim()}>Send</button>
      </form>
      <p className="chat-privacy">AI can make mistakes. Don’t share payment or passport details. <a href="/privacy">Privacy</a>{messages.length > 0 && !busy && <button type="button" onClick={() => { setMessages([]); setError('') }}>Clear chat</button>}</p>
    </section>}
    <button ref={launcherRef} className="chat-launcher" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5h16v11H10l-4.5 4V16H4z" /></svg>{open ? 'Close chat' : 'Ask about a trip'}
    </button>
  </>
}
