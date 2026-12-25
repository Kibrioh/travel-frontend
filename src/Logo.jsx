import './Logo.css'

function Artwork({ name, width, height }) {
  return <picture><source srcSet={`/${name}.webp`} type="image/webp" /><img className={name} src={`/${name}.png`} width={width} height={height} alt="" /></picture>
}

// Round badge with the infinity artwork and script lettering, both cut from
// "public/infinity safaris.jpeg". The words beside it are real text so they stay sharp.
// tone="light" switches the words to cream and gold for dark backgrounds.
export default function Logo({ tone = 'dark' }) {
  return <span className={`logo logo-${tone}`} role="img" aria-label="Infinity Tours and Travel Agency. More destinations, bigger dreams.">
    <span className="logo-round">
      <Artwork name="infinity-emblem" width="480" height="270" />
      <Artwork name="infinity-wordmark" width="560" height="166" />
    </span>
    <span className="logo-words" aria-hidden="true">
      <span className="logo-tagline">More Destinations<em>Bigger Dreams</em></span>
      <span className="logo-sub">Tours and Travel Agency</span>
    </span>
  </span>
}
