import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/phase1/context/AuthContext'

/** Skeleton spinner shown while auth session is loading */
function AuthLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl animate-pulse-soft"
             style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }} />
        <p className="text-white/40 text-sm">Loading…</p>
      </div>
    </div>
  )
}

/** Redirects unauthenticated users to /login */
export function ProtectedRoute() {
  const { session, isLoading } = useAuth()
  if (isLoading) return <AuthLoader />
  if (!session) return <Navigate to="/login" replace />
  return <Outlet />
}

/** Redirects already-authenticated users away from auth pages */
export function PublicRoute() {
  const { session, isLoading } = useAuth()
  if (isLoading) return <AuthLoader />
  if (session) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
