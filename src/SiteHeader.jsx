import { useEffect, useState } from 'react'
import './SiteHeader.css'
import Logo from './Logo.jsx'

const links = [['/', 'Home'], ['/destinations', 'Destinations'], ['/tours', 'Safaris & Tours'], ['/accommodation', 'Accommodation'], ['/trip-planner', 'Trip planner'], ['/travel-styles', 'Travel styles'], ['/about', 'Our story'], ['/contact', 'Contact']]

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
  const link = ([href, label]) => <a key={href} className={href === '/trip-planner' ? 'phone-only' : undefined} href={href} aria-current={path === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>

  return <>
    <div className="top-bar"><div className="top-bar-inner"><span className="top-bar-line">More destinations, bigger dreams</span><nav aria-label="Helpful links"><a href="/trip-planner">Trip cost planner</a><a href="/travel-guide">Travel guide</a><a href="/booking-information">How booking works</a><a href="/faq">FAQ</a></nav></div></div>
    <header className={compact ? 'site-header is-compact' : 'site-header'}><div className="nav-wrap">
      <a className="brand" href="/" aria-label="Infinity Tours and Travel Agency home"><Logo /></a>
      <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-controls="primary-menu" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /><span /></button>
      <nav id="primary-menu" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">{links.map(link)}<a className="button button-dark nav-cta" href="/enquire" onClick={() => setOpen(false)}>Plan my trip <span aria-hidden="true" className="arrow">↗</span></a></nav>
    </div></header>
  </>
}
