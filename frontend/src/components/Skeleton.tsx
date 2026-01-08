import clsx from 'clsx'

type Props = {
  className?: string
  rounded?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Skeleton({ className, rounded = 'lg' }: Props) {
  return (
    <div
      className={clsx(
        'relative overflow-hidden bg-white/30',
        'before:absolute before:inset-0 before:translate-x-[-60%] before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent before:animate-[shimmer_1.25s_infinite]',
        rounded === 'sm' && 'rounded-lg',
        rounded === 'md' && 'rounded-xl',
        rounded === 'lg' && 'rounded-2xl',
        rounded === 'xl' && 'rounded-3xl',
        className,
      )}
    />
  )
}
