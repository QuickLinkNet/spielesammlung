import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './core/AppContext'
import { HomePage } from './pages/HomePage'
import { LibraryPage } from './pages/LibraryPage'
import { GamePage } from './pages/GamePage'
import { ParentsPage } from './pages/ParentsPage'

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/spiele" element={<LibraryPage />} />
          <Route path="/spiel/:gameId" element={<GamePage />} />
          <Route path="/eltern" element={<ParentsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  )
}
