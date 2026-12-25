import { useEffect, useState } from 'react'
import './SiteHeader.css'
import Logo from './Logo.jsx'

const leftLinks = [['/destinations', 'Destinations'], ['/tours', 'Safaris & Tours'], ['/accommodation', 'Accommodation']]
const rightLinks = [['/travel-styles', 'Travel styles'], ['/about', 'Our story'], ['/contact', 'Contact']]

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    // Two thresholds stop the header flickering around a single scroll position.
    const onScroll = () => setCompact((current) => window.scrollY > (current ? 20 : 90))
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const path = window.location.pathname
  const link = ([href, label]) => <a key={href} href={href} aria-current={path === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>

  return <header className={compact ? 'site-header is-compact' : 'site-header'}><div className="nav-wrap">
    <a className="brand header-badge" href="/" aria-label="Infinity Tours and Travel Agency home"><Logo /></a>
    <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-controls="primary-menu" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
    <nav id="primary-menu" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
      <div className="nav-side nav-left">{leftLinks.map(link)}</div>
      <div className="nav-side nav-right">{rightLinks.map(link)}<a className="button button-dark nav-cta" href="/enquire" onClick={() => setOpen(false)}>Plan my trip <span aria-hidden="true" className="arrow">↗</span></a></div>
    </nav>
  </div></header>
}
