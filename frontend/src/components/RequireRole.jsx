import { cloneElement, isValidElement, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { apiRequest } from '../utility/api'

function RequireRole({ allowedRoles, children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isUnauthenticated, setIsUnauthenticated] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest('/auth/session')
      .then(({ user: sessionUser }) => {
        if (active) setUser(sessionUser)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.status === 401) {
          setIsUnauthenticated(true)
        } else {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (isLoading) {
    return <div className="loading-screen" role="status">Loading your workspace…</div>
  }
  if (isUnauthenticated) return <Navigate to="/" replace />
  if (error) return <div className="loading-screen" role="alert">Unable to verify your session: {error}</div>
  if (!user) return <Navigate to="/" replace />
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'student' ? '/student/dashboard' : '/admin/dashboard'} replace />
  }

  return isValidElement(children) ? cloneElement(children, { user }) : children
}

export default RequireRole
