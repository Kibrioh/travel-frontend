import './Logo.css'

// Original Infinity artwork, cropped below the "Explore • Discover • Experience More" line,
// trimmed to its edges and given a transparent background (public/infinity-logo-mark.*).
// tone="light" is for dark backgrounds: the artwork sits on a cream card so the green stays visible.
export default function Logo({ tone = 'dark', className = '' }) {
  return <span className={`logo logo-${tone} ${className}`.trim()}>
    <picture>
      <source srcSet="/infinity-logo-mark.webp" type="image/webp" />
      <img className="logo-img" src="/infinity-logo-mark.png" width="720" height="424" alt="Infinity Tours and Travel Agency" />
    </picture>
  </span>
}
