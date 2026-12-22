import { SocialIcon } from './SocialIcons.jsx'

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

const cleanSocialUrl = (value, allowedHosts) => {
  const href = cleanHttpsUrl(value)
  if (!href) return ''
  const hostname = new URL(href).hostname.toLowerCase()
  return allowedHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`)) ? href : ''
}

export const socialProfiles = [
  { name: 'Instagram', value: import.meta.env.VITE_SOCIAL_INSTAGRAM_URL, hosts: ['instagram.com'] },
  { name: 'Facebook', value: import.meta.env.VITE_SOCIAL_FACEBOOK_URL, hosts: ['facebook.com', 'fb.me'] },
  { name: 'TikTok', value: import.meta.env.VITE_SOCIAL_TIKTOK_URL, hosts: ['tiktok.com'] },
  { name: 'YouTube', value: import.meta.env.VITE_SOCIAL_YOUTUBE_URL, hosts: ['youtube.com', 'youtu.be'] },
  { name: 'LinkedIn', value: import.meta.env.VITE_SOCIAL_LINKEDIN_URL, hosts: ['linkedin.com'] },
  { name: 'X', value: import.meta.env.VITE_SOCIAL_X_URL, hosts: ['x.com', 'twitter.com'] },
].flatMap(({ name, value, hosts }) => {
  const href = cleanSocialUrl(value, hosts)
  return href ? [{ name, href }] : []
})

export function SocialLinks() {
  if (!socialProfiles.length) return null

  return <div className="footer-socials">
    <span>FOLLOW ALONG</span>
    <nav aria-label="Social media">
      {socialProfiles.map(({ name, href }) => <a className="social-icon-link" key={name} href={href} target="_blank" rel="noreferrer" aria-label={`Follow us on ${name}`} title={name}><SocialIcon name={name}/></a>)}
    </nav>
  </div>
}
