import './Logo.css'

// Strand passing over the crossing: forest coming in from lower-left, gold leaving to upper-right.
// These are exact sub-curves of the two loops so they sit seamlessly on top of them.
// The gap is slightly shorter than the overlay so the overlay ends sit on solid stroke (no anti-aliasing seams).
const GAP = 'M26.37 26.97C28.48 25.24 30.4 22.8 32 20C33.6 17.2 35.52 14.88 37.63 13.1'
const OVER_FOREST = 'M24.75 28.13C27.5 26.25 30 23.5 32 20'
const OVER_GOLD = 'M32 20C34 16.5 36.5 13.75 39.25 11.88'

// Two-tone infinity ribbon with a small sun in the right loop.
// The "gap" stroke takes the surrounding background colour (set per tone in Logo.css) to create the over/under weave.
export function LogoMark({ className = 'logo-mark' }) {
  return <svg className={className} viewBox="0 0 64 40" aria-hidden="true" focusable="false">
    <path className="logo-forest" d="M32 20C28 13 22 9 16 9 10 9 6 14 6 20s4 11 10 11c6 0 12-4 16-11" />
    <path className="logo-gold" d="M32 20c4-7 10-11 16-11 6 0 10 5 10 11s-4 11-10 11c-6 0-12-4-16-11" />
    <path className="logo-gap" d={GAP} />
    <path className="logo-forest logo-over" d={OVER_FOREST} />
    <path className="logo-gold logo-over" d={OVER_GOLD} />
    <circle className="logo-sun" cx="48" cy="20" r="3.4" />
  </svg>
}

export default function Logo({ tone = 'dark', className = '' }) {
  return <span className={`logo logo-${tone} ${className}`.trim()}>
    <LogoMark />
    <span className="logo-text">
      <span className="logo-name">Infinity</span>
      <span className="logo-tagline">Tours &amp; Travel</span>
    </span>
  </span>
}
