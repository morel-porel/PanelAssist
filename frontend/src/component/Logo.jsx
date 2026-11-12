import logoGreen from '../assets/logo-green.png'
import logoWhite from '../assets/logo-white.png'

export default function Logo({ tone, className = '' }) {
  const src = tone === 'onDark' ? logoWhite : logoGreen

  return (
    <img
      alt="PanelAssist"
      className={`w-auto object-contain ${className}`}
      src={src}
    />
  )
}
