import { cloneElement, isValidElement, useEffect } from 'react'
import { Spinner } from '@heroui/react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

function RequireRole({ allowedRoles, children }) {
  const user = useAuthStore((state) => state.user)
  const isCheckingSession = useAuthStore((state) => state.isCheckingSession)
  const hasCheckedSession = useAuthStore((state) => state.hasCheckedSession)
  const sessionError = useAuthStore((state) => state.sessionError)
  const isUnauthenticated = useAuthStore((state) => state.isUnauthenticated)
  const checkSession = useAuthStore((state) => state.checkSession)

  useEffect(() => {
    if (!hasCheckedSession && !isCheckingSession) {
      checkSession()
    }
  }, [hasCheckedSession, isCheckingSession, checkSession])

  if (!hasCheckedSession || isCheckingSession) {
    return <div className="grid min-h-screen place-items-center gap-3 text-sm text-slate-600" role="status"><Spinner color="accent" />Loading your workspace…</div>
  }
  if (isUnauthenticated) return <Navigate to="/" replace />
  if (sessionError) return <div className="grid min-h-screen place-items-center text-sm text-danger" role="alert">Unable to verify your session: {sessionError}</div>
  if (!user) return <Navigate to="/" replace />
  if (!allowedRoles.includes(user.role)) {
    const home = user.role === 'student'
      ? '/student/dashboard'
      : user.role === 'teacher'
        ? '/teacher/dashboard'
        : '/admin/dashboard'
    return <Navigate to={home} replace />
  }

  return isValidElement(children) ? cloneElement(children, { user }) : children
}

export default RequireRole
