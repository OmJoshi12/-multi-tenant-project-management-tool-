import { motion } from 'framer-motion'

import { Glass } from './Glass'

export function Loader({ label = 'Loading…' }: { label?: string }) {
  return (
    <Glass className="inline-flex items-center gap-3 px-4 py-3">
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="h-2 w-2 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400"
            animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12 }}
          />
        ))}
      </div>
      <div className="text-sm font-medium text-ink-700 dark:text-white/80">{label}</div>
    </Glass>
  )
}
