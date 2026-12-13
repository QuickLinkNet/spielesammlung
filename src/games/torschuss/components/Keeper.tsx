interface Props {
  /** SVG-Position der Füße (Mitte) */
  x: number
  y: number
  /** Hecht-Neigung in Grad (0 = steht) */
  tilt: number
  happy: boolean
}

const SPIKES = 'M-26,-30 L-32,-46 L-20,-40 L-18,-58 L-8,-46 L0,-64 L8,-46 L18,-58 L20,-40 L32,-46 L26,-30 Z'

/** Igel-Torwart mit dicken Handschuhen – original gezeichnet. */
export function Keeper({ x, y, tilt, happy }: Props) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt} 0 -26) scale(0.8)`} aria-hidden>
      <ellipse cx={0} cy={2} rx={24} ry={5} fill="rgba(0,0,0,.18)" />
      <path d={SPIKES} fill="#6b4226" />
      <ellipse cx={0} cy={-24} rx={22} ry={24} fill="#8b5a32" />
      <ellipse cx={0} cy={-20} rx={15} ry={17} fill="#f1d3a8" />
      {/* Trikot */}
      <path d="M-15,-10 Q0,-2 15,-10 L14,0 L-14,0 Z" fill="#ff9f1c" />
      <circle cx={-6} cy={-28} r={3.2} fill="#2b1a10" />
      <circle cx={6} cy={-28} r={3.2} fill="#2b1a10" />
      <circle cx={-5} cy={-29} r={1} fill="#fff" />
      <circle cx={7} cy={-29} r={1} fill="#fff" />
      <ellipse cx={0} cy={-21} rx={3.5} ry={2.6} fill="#2b1a10" />
      <path d={happy ? 'M-6,-15 Q0,-9 6,-15' : 'M-5,-14 Q0,-12 5,-14'} stroke="#2b1a10" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      {/* Arme + Handschuhe */}
      <path d="M-18,-26 L-32,-46" stroke="#8b5a32" strokeWidth={6} strokeLinecap="round" />
      <path d="M18,-26 L32,-46" stroke="#8b5a32" strokeWidth={6} strokeLinecap="round" />
      <circle cx={-34} cy={-50} r={9} fill="#3ddc97" stroke="#1d8c5c" strokeWidth={2} />
      <circle cx={34} cy={-50} r={9} fill="#3ddc97" stroke="#1d8c5c" strokeWidth={2} />
      <ellipse cx={-9} cy={0} rx={7} ry={4} fill="#2b1a10" />
      <ellipse cx={9} cy={0} rx={7} ry={4} fill="#2b1a10" />
    </g>
  )
}
