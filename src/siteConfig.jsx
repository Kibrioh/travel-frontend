const cleanHttpsUrl = (value) => {
  if (!value) return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.toString() : ''
  } catch {
    return ''
  }
}

export const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')
export const businessEmail = (import.meta.env.VITE_BUSINESS_EMAIL || '').trim()
export const businessPhone = (import.meta.env.VITE_BUSINESS_PHONE || '').trim()
export const businessLocation = (import.meta.env.VITE_BUSINESS_LOCATION || '').trim()
export const siteUrl = cleanHttpsUrl(import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : ''))

export const socialProfiles = [
  ['Instagram', import.meta.env.VITE_SOCIAL_INSTAGRAM_URL],
  ['Facebook', import.meta.env.VITE_SOCIAL_FACEBOOK_URL],
  ['TikTok', import.meta.env.VITE_SOCIAL_TIKTOK_URL],
  ['YouTube', import.meta.env.VITE_SOCIAL_YOUTUBE_URL],
].flatMap(([name, value]) => {
  const href = cleanHttpsUrl(value)
  return href ? [{ name, href }] : []
})

export function SocialLinks() {
  if (!socialProfiles.length) return null

  return <div className="footer-socials">
    <span>FOLLOW ALONG</span>
    <nav aria-label="Social media">
      {socialProfiles.map(({ name, href }) => <a key={name} href={href} target="_blank" rel="noreferrer">{name}<span aria-hidden="true"> ↗</span></a>)}
    </nav>
  </div>
}
