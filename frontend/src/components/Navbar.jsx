import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../utility/api'

function Navbar({ user }) {
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSignOut() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <header className="topbar">
      <div><p className="topbar-title">Admin workspace</p><p className="topbar-caption">Your learning community at a glance</p></div>
      <div className="topbar-actions">
        <div className="user-chip">
          <span className="avatar">{user?.name?.slice(0, 1)?.toUpperCase() ?? 'A'}</span>
          <span className="user-name">{user?.name ?? 'Account'}</span>
        </div>
        <button className="quiet-button" onClick={handleSignOut} type="button" aria-label="Sign out">
          <LogOut size={17} /><span>Sign out</span>
        </button>
      </div>
      {error && <span className="topbar-error" role="status">{error}</span>}
    </header>
  )
}

export default Navbar
