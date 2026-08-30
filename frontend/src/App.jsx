import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import SessionLoginForm from './pages/auth/SessionLoginForm'
import DocumentUploadPage from './pages/admin/DocumentUploadPage'
import SessionAdministrationPage from './pages/admin/SessionAdministrationPage'
import SessionReadinessPage from './pages/admin/SessionReadinessPage'
import ConsolidationPage from './pages/consolidation/ConsolidationPage'
import ReportPage from './pages/consolidation/ReportPage'
import SessionDashboard from './pages/session/SessionDashboard'
import useSessionStore from './store/sessionStore'

function App() {
  const restoreFromStorage = useSessionStore((state) => state.restoreFromStorage)

  useEffect(() => {
    restoreFromStorage()
  }, [restoreFromStorage])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SessionLoginForm />} />
        <Route path="/login" element={<SessionLoginForm />} />
        <Route path="/session" element={<SessionDashboard />} />
        <Route path="/session/:sessionId" element={<SessionDashboard />} />
        <Route path="/consolidation/:sessionId" element={<ConsolidationPage />} />
        <Route path="/consolidation/:sessionId/report" element={<ReportPage />} />
        <Route path="/admin/upload" element={<DocumentUploadPage />} />
        <Route path="/admin" element={<SessionAdministrationPage />} />
        <Route path="/admin/session/:sessionId/readiness" element={<SessionReadinessPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
