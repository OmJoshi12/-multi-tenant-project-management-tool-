import { Skeleton } from './Skeleton'
import { Glass } from './Glass'

export function ProjectCardSkeleton() {
  return (
    <Glass className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-6 w-16" rounded="md" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-6 w-28" />
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-11 w-11" rounded="xl" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>
      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-10" />
        </div>
        <Skeleton className="h-2.5 w-full" />
      </div>
    </Glass>
  )
}
