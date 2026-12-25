import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'

const env = loadEnv('production', process.cwd(), 'VITE_')
const rawSiteUrl = (process.env.VITE_SITE_URL || env.VITE_SITE_URL || '').trim()
const siteUrl = rawSiteUrl ? new URL(rawSiteUrl.startsWith('http') ? rawSiteUrl : `https://${rawSiteUrl}`).origin : ''
const outputDir = resolve('dist')

const pages = [
  '/', '/destinations', '/tours', '/accommodation', '/trip-planner', '/safaris/night', '/safaris/balloon', '/safaris/air', '/travel-styles', '/about', '/contact', '/enquire', '/travel-guide', '/faq', '/privacy', '/booking-information',
  ...['maasai-mara', 'amboseli', 'diani-beach', 'mount-kenya', 'tsavo', 'samburu'].map((slug) => `/destinations/${slug}`),
  ...['maasai-mara-safari', 'amboseli-tsavo', 'kenya-coast-escape', 'kenya-safari-adventure'].map((slug) => `/tours/${slug}`),
]

const sitemap = siteUrl
  ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((path) => `<url><loc>${siteUrl}${path}</loc></url>`).join('')}</urlset>\n`
  : ''
const robots = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin/\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`

await mkdir(outputDir, { recursive: true })
await writeFile(resolve(outputDir, 'robots.txt'), robots)
if (sitemap) await writeFile(resolve(outputDir, 'sitemap.xml'), sitemap)
