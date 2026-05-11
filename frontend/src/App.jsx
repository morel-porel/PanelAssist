import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SessionLoginForm from './pages/auth/SessionLoginForm'
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* <Route path="/" element={<div>PanelAssist — Home</div>} /> */}
        <Route path="/" element={<SessionLoginForm />} />
        <Route path="/login" element={<div>Login Page — placeholder</div>} />
        <Route path="/session" element={<div>Session Dashboard -placeholder</div>} />
        <Route path="/session/:sessionId" element={<div>Session Dashboard — placeholder</div>} />
        <Route path="/admin" element={<div>Admin Dashboard — placeholder</div>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App