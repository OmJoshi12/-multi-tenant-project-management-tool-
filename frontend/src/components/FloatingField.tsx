import type { ChangeEventHandler } from 'react'

import clsx from 'clsx'
import { motion } from 'framer-motion'
import { useId, useState } from 'react'

import { Input } from './Input'
import { Textarea } from './Textarea'

type Props = {
  label: string
  value: string
  onChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>
  placeholder?: string
  multiline?: boolean
  rows?: number
  error?: string | null
}

export function FloatingField({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  rows = 4,
  error,
}: Props) {
  const id = useId()
  const [focused, setFocused] = useState(false)

  const raised = focused || value.trim().length > 0

  return (
    <div className="space-y-2">
      <div className="relative">
        {/* Floating Label */}
        <motion.label
          htmlFor={id}
          className={clsx(
            'pointer-events-none absolute left-3 top-3 z-10 origin-left text-sm font-semibold',
            error
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-gray-600 dark:text-gray-300',
          )}
          animate={
            raised
              ? { y: -18, scale: 0.82, opacity: 1 }
              : { y: 0, scale: 1, opacity: 0.95 }
          }
          transition={{ type: 'spring', stiffness: 480, damping: 36 }}
        >
          {label}
        </motion.label>

        {/* Field */}
        {multiline ? (
          <Textarea
            id={id}
            value={value}
            onChange={onChange}
            rows={rows}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={raised ? placeholder : ''}
            className={clsx(
              'pt-8 text-[15px] font-medium',
              'text-gray-900 dark:text-white',
              'placeholder:text-gray-400 dark:placeholder:text-gray-500',
              // ✅ subtle field background for visibility
              'bg-white/90 dark:bg-zinc-900/80',
              // ✅ better border / focus
              error
                ? 'ring-rose-500/40 focus:ring-rose-500'
                : 'ring-gray-300 focus:ring-indigo-500 dark:ring-white/20 dark:focus:ring-indigo-400',
            )}
          />
        ) : (
          <Input
            id={id}
            value={value}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={raised ? placeholder : ''}
            className={clsx(
              'pt-8 text-[15px] font-medium',
              'text-gray-900 dark:text-white',
              'placeholder:text-gray-400 dark:placeholder:text-gray-500',
              'bg-white/90 dark:bg-zinc-900/80',
              error
                ? 'ring-rose-500/40 focus:ring-rose-500'
                : 'ring-gray-300 focus:ring-indigo-500 dark:ring-white/20 dark:focus:ring-indigo-400',
            )}
          />
        )}
      </div>

      {/* Error */}
      {error ? (
        <motion.div
          initial={{ opacity: 0, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-semibold text-rose-600 dark:text-rose-400"
        >
          {error}
        </motion.div>
      ) : null}
    </div>
  )
}
