const socialArtwork = {
  instagram: <g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.6" r="1" fill="currentColor" stroke="none"/></g>,
  facebook: <path d="M13.5 21v-8h2.8l.4-3h-3.2V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.6-.1-2.7 0-4.5 1.6-4.5 4.7V10H7v3h2.7v8z"/>,
  tiktok: <path d="M19.5 8.2a7 7 0 0 1-4.4-2v8.1a5.7 5.7 0 1 1-5.7-5.7c.4 0 .8 0 1.2.1v3.1a2.7 2.7 0 1 0 1.7 2.5V3h3.1c.2 2.2 1.4 3.6 4.1 3.9z"/>,
  youtube: <><path d="M23.3 6.2a3 3 0 0 0-2.1-2.1C19.3 3.6 12 3.6 12 3.6s-7.3 0-9.2.5A3 3 0 0 0 .7 6.2 31 31 0 0 0 .2 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.2.5 9.2.5s7.3 0 9.2-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-5.8 31 31 0 0 0-.5-5.8Z"/><path d="m9.6 15.5 6.1-3.5-6.1-3.5z" className="social-icon-cutout"/></>,
  linkedin: <path d="M20.4 3H3.6C3.3 3 3 3.3 3 3.7v16.6c0 .4.3.7.6.7h16.8c.3 0 .6-.3.6-.7V3.7c0-.4-.3-.7-.6-.7ZM8.3 18H5.4V9h2.9zM6.9 7.8a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM18 18h-2.9v-4.4c0-1.1 0-2.5-1.5-2.5s-1.7 1.2-1.7 2.4V18H9V9h2.8v1.2h.1c.4-.7 1.4-1.5 2.8-1.5 3 0 3.5 2 3.5 4.5z"/>,
  x: <path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-6.6L6.3 22H3.2l7.3-8.4L2.8 2h6.4l4.4 6.1zM17.8 19.9h1.7L8.4 4H6.6z"/>,
}

export function SocialIcon({ name }) {
  const key = name.trim().toLowerCase()
  const artwork = socialArtwork[key]
  if (!artwork) return null

  return <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{artwork}</svg>
}

export function WhatsAppIcon() {
  return <svg className="whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.3-4.7a8.5 8.5 0 1 1 16.2-4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
    <path d="M8.2 7.5c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.9 4.4 3.9 2.2.9 2.6.7 3.1.7.5-.1 1.6-.7 1.8-1.3.2-.7.2-1.2.1-1.3-.1-.1-.3-.2-.7-.4l-1.7-.8c-.3-.1-.5-.2-.7.2-.2.3-.7.8-.9 1-.2.2-.3.2-.7.1-.3-.2-1.2-.5-2.2-1.4-.8-.7-1.4-1.6-1.6-1.9-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5z" fill="currentColor"/>
  </svg>
}
