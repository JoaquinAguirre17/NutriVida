import { Navigate, Route, Routes } from 'react-router-dom'
import { PracticeProvider } from './context/PracticeContext.jsx'
import { useAuth } from './context/useAuth.js'
import AppLayout from './components/layout/AppLayout.jsx'
import AppointmentsPage from './pages/AppointmentsPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import ConsultationsPage from './pages/ConsultationsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PatientsPage from './pages/PatientsPage.jsx'
import PatientProfileLayout from './pages/patient/PatientProfileLayout.jsx'
import PatientHistoryPage from './pages/patient/PatientHistoryPage.jsx'
import PatientConsultationsPage from './pages/patient/PatientConsultationsPage.jsx'
import PatientOnlineFormsPage from './pages/patient/PatientOnlineFormsPage.jsx'
import PatientMeasurementsPage from './pages/patient/PatientMeasurementsPage.jsx'
import PatientPlansPage from './pages/patient/PatientPlansPage.jsx'
import PatientProgressPage from './pages/patient/PatientProgressPage.jsx'
import HelpPage from './pages/HelpPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import OnlineFormPage from './pages/OnlineFormPage.jsx'

function AuthLoading() {
  return <main className="auth-loading" role="status">Verificando sesión…</main>
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoading />
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RequireAdmin({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoading />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/patients" replace />
  return children
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoading />
  if (user) return <Navigate to="/patients" replace />
  return children
}

// Las rutas mantienen cada módulo separado y permiten abrirlo directamente por URL.
function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestRoute><AuthPage mode="login" /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><AuthPage mode="register" /></GuestRoute>} />
      <Route path="/online/:token" element={<OnlineFormPage />} />
      <Route element={<RequireAuth><PracticeProvider><AppLayout /></PracticeProvider></RequireAuth>}>
        <Route index element={<Navigate to="/patients" replace />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="patients/:patientId" element={<PatientProfileLayout />}>
          <Route index element={<Navigate to="history" replace />} />
          <Route path="plans" element={<PatientPlansPage />} />
          <Route path="consultations" element={<PatientConsultationsPage />} />
          <Route path="online" element={<PatientOnlineFormsPage />} />
          <Route path="anthropometry" element={<PatientMeasurementsPage />} />
          <Route path="history" element={<PatientHistoryPage />} />
          <Route path="progress" element={<PatientProgressPage />} />
        </Route>
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="consultations" element={<ConsultationsPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
