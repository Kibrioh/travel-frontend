import './Logo.css'

// Original Infinity artwork, cropped below the "More Destinations • Bigger Dreams" line,
// trimmed to its edges and given a transparent background (public/infinity-safaris-logo.*).
// tone="light" is for dark backgrounds: the artwork sits on a cream card so the navy stays visible.
export default function Logo({ tone = 'dark', className = '' }) {
  return <span className={`logo logo-${tone} ${className}`.trim()}>
    <picture>
      <source srcSet="/infinity-safaris-logo.webp" type="image/webp" />
      <img className="logo-img" src="/infinity-safaris-logo.png" width="720" height="689" alt="Infinity Tours and Travel Agency" />
    </picture>
  </span>
}
