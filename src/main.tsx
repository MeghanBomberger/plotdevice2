import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import RequireAuth from './components/RequireAuth'
import App from './App'
import Dashboard from './pages/Dashboard'
import GettingStarted from './pages/GettingStarted'
import Library from './pages/Library'
import WritingDesk from './pages/WritingDesk'
import UniverseWriter from './pages/UniverseWriter'
import { writingDeskGroups } from './pages/writingDeskChoices'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import '@fontsource/andika'
import '@fontsource/andika/700.css'
import '@fontsource/varela-round'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/caveat'
import '@fontsource/uncial-antiqua'
import '@fontsource/yesteryear'
import '@fontsource/ms-madi'
import '@fontsource/sassy-frass'
import './index.css'

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <App />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'getting-started', element: <GettingStarted /> },
      { path: 'library', element: <Library /> },
      { path: 'writing-desk', element: <WritingDesk /> },
      { path: 'writer/universe', element: <UniverseWriter /> },
      { path: 'writer/universe/:id', element: <UniverseWriter /> },
      ...writingDeskGroups.flatMap(group =>
        group.choices.filter(({ path }) => path !== 'universe').map(({ path }) => ({ path: `writer/${path}`, element: <></> })),
      ),
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)
