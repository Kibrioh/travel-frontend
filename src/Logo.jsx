import './Logo.css'

function Artwork({ name, width, height }) {
  return <picture><source srcSet={`/${name}.webp`} type="image/webp" /><img className={name} src={`/${name}.png`} width={width} height={height} alt="" /></picture>
}

// Horizontal version of the Infinity logo: the emblem and script lettering are cut from
// "public/infinity safaris.jpeg", and the small line is real text so it stays sharp.
// tone="light" puts it on a cream card for dark backgrounds.
export default function Logo({ tone = 'dark' }) {
  return <span className={`logo logo-${tone}`} role="img" aria-label="Infinity Tours and Travel Agency">
    <Artwork name="infinity-emblem" width="480" height="270" />
    <span className="logo-name"><Artwork name="infinity-wordmark" width="560" height="166" /><span className="logo-sub" aria-hidden="true">Tours and Travel Agency</span></span>
  </span>
}
