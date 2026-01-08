import { motion } from 'framer-motion'

import { usePrefersReducedMotion } from '../lib/motion'

type Props = {
  value: number
  size?: number
  stroke?: number
}

export function CompletionRing({ value, size = 44, stroke = 4 }: Props) {
  const reduced = usePrefersReducedMotion()
  const v = Math.max(0, Math.min(100, value))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const dash = (v / 100) * c

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(15,23,42,0.10)"
          strokeWidth={stroke}
          fill="transparent"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={`${dash} ${c}`}
          initial={reduced ? false : { strokeDasharray: `0 ${c}` }}
          animate={reduced ? false : { strokeDasharray: `${dash} ${c}` }}
          transition={reduced ? undefined : { type: 'spring', stiffness: 320, damping: 30 }}
        />
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-[11px] font-semibold text-ink-700">
        {Math.round(v)}%
      </div>
    </div>
  )
}
