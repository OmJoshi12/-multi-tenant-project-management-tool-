import { AnimatePresence } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'

import { Page } from './components/Page'
import { AppShell } from './layouts/AppShell'
import { Dashboard } from './pages/Dashboard'
import { NotFound } from './pages/NotFound'
import { ProjectDetail } from './pages/ProjectDetail'

export default function App() {
  const location = useLocation()
  return (
    <AppShell>
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <Page>
                <Dashboard />
              </Page>
            }
          />
          <Route
            path="/projects/:id"
            element={
              <Page>
                <ProjectDetail />
              </Page>
            }
          />
          <Route
            path="*"
            element={
              <Page>
                <NotFound />
              </Page>
            }
          />
        </Routes>
      </AnimatePresence>
    </AppShell>
  )
}
