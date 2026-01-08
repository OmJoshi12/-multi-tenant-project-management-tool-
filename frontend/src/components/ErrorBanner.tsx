type Props = {
  title?: string
  message: string
}

export function ErrorBanner({ title = 'Something went wrong', message }: Props) {
  return (
    <div className="rounded-3xl bg-white/55 px-4 py-3 text-sm ring-1 ring-red-500/20 backdrop-blur-xl shadow-[0_18px_70px_rgba(244,63,94,0.12)] dark:bg-white/10">
      <div className="font-semibold text-red-800 dark:text-rose-200">{title}</div>
      <div className="mt-1 text-red-700/90 dark:text-rose-200/80">{message}</div>
    </div>
  )
}
