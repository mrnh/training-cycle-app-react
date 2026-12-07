const svgProps = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

/** Speaker with sound waves; crossed out when the sound is off. */
export function SoundIcon({ on }) {
  return (
    <svg {...svgProps}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
      {on && <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />}
      {!on && <path d="M16 9.5l5 5M21 9.5l-5 5" />}
    </svg>
  )
}

/** Phone with vibration marks on both sides; crossed out when vibration is off. */
export function VibrationIcon({ on }) {
  return (
    <svg {...svgProps}>
      <rect x="8" y="3.5" width="8" height="17" rx="1.5" />
      <path d="M4.5 9v6M19.5 9v6M2 11v2M22 11v2" />
      {!on && <path d="M4 4l16 16" />}
    </svg>
  )
}
