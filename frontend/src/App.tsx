import { Navigate, Route, Routes } from 'react-router-dom'
import CalendarDisguise from './pages/CalendarDisguise'
import Compass from './pages/Compass'
import Dashboard from './pages/Dashboard'
import Status from './pages/Status'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CalendarDisguise />} />
      <Route path="/compass" element={<Compass />} />
      <Route path="/status" element={<Status />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
