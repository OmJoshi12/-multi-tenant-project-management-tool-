import { Link } from 'react-router-dom'

import { Button } from '../components/Button'

export function NotFound() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-black/5">
      <div className="text-sm font-semibold text-ink-900">Not found</div>
      <div className="mt-1 text-sm text-ink-600">
        The page you’re looking for doesn’t exist.
      </div>
      <div className="mt-4">
        <Link to="/">
          <Button>Back to dashboard</Button>
        </Link>
      </div>
    </div>
  )
}
