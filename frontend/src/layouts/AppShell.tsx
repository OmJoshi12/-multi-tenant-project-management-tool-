import type { ReactNode } from 'react'

import { CommandPalette } from '../components/CommandPalette'
import { IconButton } from '../components/IconButton'
import { NavRail } from '../components/NavRail'
import { OrgSwitcher } from '../components/OrgSwitcher'
import { ThemeToggle } from '../components/ThemeToggle'
import { Search } from 'lucide-react'

type Props = {
  children: ReactNode
}

function AppShellContent({ children }: Props) {
  return (
    <div className="flex min-h-screen text-ink-900 dark:text-white">
      <NavRail />
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-black/5 bg-white/60 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/80 dark:backdrop-blur-2xl">
          <div className="flex h-16 items-center justify-between gap-4 px-6">
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              <CommandPalette
                trigger={
                  <IconButton aria-label="Search" tone="default">
                    <Search className="h-4 w-4" />
                  </IconButton>
                }
              />
              <OrgSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}

export function AppShell({ children }: Props) {
  return <AppShellContent>{children}</AppShellContent>
}
