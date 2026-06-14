import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/phase1/context/AuthContext'
import { ThemeProvider } from '@/phase1/context/ThemeContext'
import { ToastProvider } from '@/phase1/components/layout/Toast'
import { ProtectedRoute, PublicRoute } from '@/phase1/components/auth/ProtectedRoute'
import { LoginPage } from '@/phase1/pages/LoginPage'
import { SignupPage } from '@/phase1/pages/SignupPage'
import { ForgotPasswordPage } from '@/phase1/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/phase1/pages/ResetPasswordPage'
import { DashboardPage } from '@/phase2/pages/DashboardPage'
import { GroupsPage } from '@/phase3/pages/GroupsPage'
import { GroupDetailPage } from '@/phase3/pages/GroupDetailPage'
// Phase 8 imports
import { JoinGroupPage } from '@/phase8/pages/JoinGroupPage'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* Public routes — redirect to /dashboard if already logged in */}
              <Route element={<PublicRoute />}>
                <Route path="/login"  element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>

              {/* Phase 8: Invite-by-link — accessible to both auth & unauth users */}
              <Route path="/join/:token" element={<JoinGroupPage />} />

              {/* Protected routes — redirect to /login if not logged in */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard"      element={<DashboardPage />} />
                <Route path="/groups"         element={<GroupsPage />} />
                <Route path="/groups/:id"     element={<GroupDetailPage />} />
              </Route>

              {/* Default redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

