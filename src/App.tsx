import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AuthProvider, useAuth } from './core/AuthContext'
import { LoginPage } from './pages/LoginPage'
import { LibraryPage } from './pages/LibraryPage'
import { GamePage } from './pages/GamePage'
import { AdminPage } from './pages/AdminPage'
import { StatusPage } from './pages/StatusPage'

function Guard({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { me } = useAuth()
  if (!me) return <Navigate to="/" replace />
  if (admin && me.role !== 'admin') return <Navigate to="/spiele" replace />
  return children
}

function AppRoutes() {
  const { phase, me } = useAuth()
  if (phase !== 'ready') return <StatusPage phase={phase} />
  return (
    <Routes>
      <Route path="/" element={me ? <Navigate to="/spiele" replace /> : <LoginPage />} />
      <Route path="/spiele" element={<Guard><LibraryPage /></Guard>} />
      <Route path="/spiel/:gameId" element={<Guard><GamePage /></Guard>} />
      <Route path="/verwaltung" element={<Guard admin><AdminPage /></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  )
}
