import { useReducedMotion } from 'framer-motion'

export function usePrefersReducedMotion(): boolean {
  return useReducedMotion() ?? false
}

type Transition = {
  type: 'spring'
  stiffness: number
  damping: number
  mass?: number
}

export const spring: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 42,
}

export const springSoft: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 36,
}

export const springSnappy: Transition = {
  type: 'spring',
  stiffness: 700,
  damping: 44,
}

export const pageTransition = {
  initial: { opacity: 0, y: 10, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: 6, filter: 'blur(10px)' },
}

export const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
}

export const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
}
