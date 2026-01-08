import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'

import { usePrefersReducedMotion } from '../lib/motion'

type Piece = {
  id: string
  leftPct: number
  size: number
  hue: number
  dx: number
  y: number
  rotate: number
  duration: number
  delay: number
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Props = {
  fireKey: number
}

export function ConfettiBurst({ fireKey }: Props) {
  const reduceMotion = usePrefersReducedMotion()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (reduceMotion) return
    if (!fireKey) return
    setOpen(true)
    const t = window.setTimeout(() => setOpen(false), 1400)
    return () => window.clearTimeout(t)
  }, [fireKey, reduceMotion])

  const pieces = useMemo<Piece[]>(() => {
    if (!fireKey) return []
    const rand = mulberry32(fireKey * 1337)
    const count = 84

    return Array.from({ length: count }, (_v, i) => {
      const leftPct = rand() * 100
      const size = 6 + rand() * 8
      const hue = 200 + rand() * 90
      const dx = (rand() - 0.5) * 220
      const y = 520 + rand() * 520
      const rotate = (rand() - 0.5) * 720
      const duration = 0.9 + rand() * 0.7
      const delay = rand() * 0.08
      return {
        id: `${fireKey}-${i}`,
        leftPct,
        size,
        hue,
        dx,
        y,
        rotate,
        duration,
        delay,
      }
    })
  }, [fireKey])

  if (reduceMotion) return null

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              className="absolute top-0 rounded-full shadow-[0_18px_70px_rgba(99,102,241,0.12)]"
              style={{
                left: `${p.leftPct}%`,
                width: `${p.size}px`,
                height: `${Math.max(4, p.size * 0.55)}px`,
                background: `linear-gradient(180deg, hsla(${p.hue}, 96%, 72%, 1) 0%, hsla(${p.hue + 30}, 96%, 62%, 1) 100%)`,
              }}
              initial={{ y: -20, x: 0, rotate: 0, opacity: 1, scale: 1 }}
              animate={{ y: p.y, x: p.dx, rotate: p.rotate, opacity: 0, scale: 0.95 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
