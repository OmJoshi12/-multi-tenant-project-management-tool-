import type { ReactNode } from 'react'

import { motion } from 'framer-motion'

import { pageTransition, spring } from '../lib/motion'

export function Page({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={spring}
      className="min-h-[calc(100vh-140px)] w-full"
    >
      {children}
    </motion.div>
  )
}
