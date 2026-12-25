import './Logo.css'

function Artwork({ name, width, height }) {
  return <picture><source srcSet={`/${name}.webp`} type="image/webp" /><img className={name} src={`/${name}.png`} width={width} height={height} alt="" /></picture>
}

// Stacked logo: the infinity artwork and script lettering (cut from "public/infinity safaris.jpeg")
// with the business line set straight underneath as real text, so it stays sharp.
// tone="light" adds a cream card, because the navy lettering disappears on dark backgrounds.
export default function Logo({ tone = 'dark' }) {
  return <span className={`logo logo-${tone}`} role="img" aria-label="Infinity Tours and Travel Agency">
    <Artwork name="infinity-emblem" width="480" height="270" />
    <Artwork name="infinity-wordmark" width="560" height="166" />
    <span className="logo-sub" aria-hidden="true">Tours and Travel Agency</span>
  </span>
}
