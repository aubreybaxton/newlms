import { useState } from 'react'
import { ArrowRight, BookOpenCheck, GraduationCap, ShieldCheck, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../utility/api'

const roles = [
  { value: 'admin', label: 'Administrator', icon: ShieldCheck },
  { value: 'student', label: 'Student', icon: GraduationCap },
  { value: 'superadmin', label: 'Super admin', icon: UserRound },
]

function Login() {
  const [role, setRole] = useState('admin')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const selectedRole = roles.find((item) => item.value === role)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const { user } = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ role, identifier: identifier.trim(), password }),
      })
      navigate(user.role === 'student' ? '/student/dashboard' : '/admin/dashboard')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-shell">
      <section className="login-art" aria-label="NewLMS introduction">
        <div className="brand-lockup">
          <span className="brand-mark"><BookOpenCheck size={23} /></span>
          <span>NewLMS</span>
        </div>
        <div className="login-art-copy">
          <p className="eyebrow">LEARN · GROW · ACHIEVE</p>
          <h1>Make every learning moment count.</h1>
          <p>A simpler space to teach, learn, and keep your campus moving forward.</p>
        </div>
        <div className="login-art-footer">One platform for your learning community.</div>
      </section>

      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-heading">
            <span className="brand-mark brand-mark-light"><BookOpenCheck size={20} /></span>
            <p className="eyebrow">WELCOME TO NEWLMS</p>
            <h2>Sign in to your account</h2>
            <p>Choose your account type to continue.</p>
          </div>

          <div className="role-picker" aria-label="Account type">
            {roles.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className={`role-option ${role === value ? 'is-selected' : ''}`}
                aria-pressed={role === value}
                onClick={() => {
                  setRole(value)
                  setError('')
                }}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <label className="field-label" htmlFor="identifier">
            {role === 'superadmin' ? 'Super admin ID' : 'Email address'}
          </label>
          <input
            id="identifier"
            className="text-field"
            type={role === 'superadmin' ? 'text' : 'email'}
            autoComplete="username"
            placeholder={role === 'superadmin' ? 'Enter your ID' : 'you@example.com'}
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
          />

          <div className="field-label-row">
            <label className="field-label" htmlFor="password">Password</label>
          </div>
          <input
            id="password"
            className="text-field"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="primary-button login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : `Continue as ${selectedRole.label}`}
            {!isSubmitting && <ArrowRight size={18} />}
          </button>
          <p className="login-footnote">Your account is protected with secure sign-in.</p>
        </form>
      </section>
    </main>
  )
}

export default Login
