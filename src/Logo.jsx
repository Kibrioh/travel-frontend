import './Logo.css'

function Artwork({ name, width, height }) {
  return <picture><source srcSet={`/${name}.webp`} type="image/webp" /><img className={name} src={`/${name}.png`} width={width} height={height} alt="" /></picture>
}

// Round badge: the infinity artwork and script lettering (cut from "public/infinity safaris.jpeg")
// with the business line curved underneath. The words are real text so they stay sharp.
// tone="light" switches the slogan to cream and gold for dark backgrounds.
export default function Logo({ tone = 'dark' }) {
  return <span className={`logo logo-${tone}`} role="img" aria-label="Infinity Tours and Travel Agency. More destinations, bigger dreams.">
    <span className="logo-round">
      <Artwork name="infinity-emblem" width="480" height="270" />
      <Artwork name="infinity-wordmark" width="560" height="166" />
      <svg className="logo-curve" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <path id="logo-curve-path" d="M13.1 108.5A87.3 87.3 0 0 0 186.9 108.5" fill="none" />
        <text><textPath href="#logo-curve-path" startOffset="50%" textAnchor="middle">TOURS AND TRAVEL AGENCY</textPath></text>
      </svg>
    </span>
    <span className="logo-tagline" aria-hidden="true">More Destinations<em>Bigger Dreams</em></span>
  </span>
}
