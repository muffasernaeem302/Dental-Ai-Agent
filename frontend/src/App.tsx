import { Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout } from './components/layout/MainLayout'
import { DentistLayout } from './components/layout/DentistLayout'
import { LoginPage } from './pages/LoginPage'
import { HomePage } from './pages/HomePage'
import { PatientChatPage } from './pages/patient/PatientChatPage'
import { PatientAppointmentsPage } from './pages/patient/PatientAppointmentsPage'
import { PatientProfilePage } from './pages/patient/PatientProfilePage'
import { PatientDashboardPage } from './pages/patient/PatientDashboardPage'
import {
  DentistDashboardPage,
  DentistAppointmentsPage,
  DentistPatientsPage,
  DentistPatientDetailPage,
  DentistAlertsPage,
} from './pages/dentist'
import { SettingsPage } from './pages/SettingsPage'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAuth } from './hooks'

function App() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<HomePage />} />
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={user.role === 'dentist' ? '/dentist' : '/patient'} replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/unauthorized"
        element={
          <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-6">
            <div className="max-w-md w-full text-center bg-white p-8 rounded-xl shadow-card border border-neutral-200">
              <h1 className="text-2xl font-bold text-neutral-900">Access Restricted</h1>
              <p className="mt-2 text-sm text-neutral-600">
                You do not have the required permissions to view this clinic section.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <a
                  href="/login"
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700"
                >
                  Switch Account
                </a>
                <a
                  href="/"
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 text-neutral-700 hover:bg-neutral-50"
                >
                  Return Home
                </a>
              </div>
            </div>
          </div>
        }
      />

      {/* Patient Routes - Protected */}
      <Route
        path="/patient"
        element={
          <ProtectedRoute allowedRoles={['patient', 'admin']}>
            <MainLayout title="Patient Portal" subtitle="Overview & Care Dashboard">
              <PatientDashboardPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/chat"
        element={
          <ProtectedRoute allowedRoles={['patient', 'admin']}>
            <MainLayout title="AI Dental Assistant" subtitle="Ask questions & symptom screening">
              <PatientChatPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/appointments"
        element={
          <ProtectedRoute allowedRoles={['patient', 'admin']}>
            <MainLayout title="Appointments" subtitle="Schedule and view your visits">
              <PatientAppointmentsPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/profile"
        element={
          <ProtectedRoute allowedRoles={['patient', 'admin']}>
            <MainLayout title="Patient Profile" subtitle="Manage your health records & insurance">
              <PatientProfilePage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Dentist Routes - Protected */}
      <Route
        path="/dentist"
        element={
          <ProtectedRoute requireDentist>
            <DentistLayout>
              <DentistDashboardPage />
            </DentistLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dentist/appointments"
        element={
          <ProtectedRoute requireDentist>
            <DentistLayout>
              <DentistAppointmentsPage />
            </DentistLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dentist/patients"
        element={
          <ProtectedRoute requireDentist>
            <DentistLayout>
              <DentistPatientsPage />
            </DentistLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dentist/patients/:id"
        element={
          <ProtectedRoute requireDentist>
            <DentistLayout>
              <DentistPatientDetailPage />
            </DentistLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/dentist/alerts"
        element={
          <ProtectedRoute requireDentist>
            <DentistLayout>
              <DentistAlertsPage />
            </DentistLayout>
          </ProtectedRoute>
        }
      />

      {/* Settings - Available for all authenticated users */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <MainLayout title="Account Settings" subtitle="Preferences & Security">
              <SettingsPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Catch-all redirect */}
      <Route
        path="*"
        element={
          user ? (
            <Navigate to={user.role === 'dentist' ? '/dentist' : '/patient'} replace />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
    </Routes>
  )
}

export default App
