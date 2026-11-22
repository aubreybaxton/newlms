import { useEffect, useState } from 'react'
import { CalendarDays, GraduationCap, LogOut, Mail, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../utility/api'

function StudentDashboard() {
  const [user, setUser] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([apiRequest('/auth/session'), apiRequest('/student/attendance')])
      .then(([session, result]) => {
        setUser(session.user)
        setAttendance(result.attendance)
      })
      .catch((requestError) => setError(requestError.message))
  }, [])

  async function handleSignOut() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="student-shell">
      <header className="student-topbar">
        <div className="brand-lockup brand-lockup-dark">
          <span className="brand-mark"><GraduationCap size={22} /></span>
          <span>NewLMS</span>
        </div>
        <button className="quiet-button" type="button" onClick={handleSignOut}>
          <LogOut size={17} /> Sign out
        </button>
      </header>

      <section className="student-content">
        <div className="page-heading">
          <p className="eyebrow">STUDENT PORTAL</p>
          <h1>Welcome{user?.name ? `, ${user.name}` : ' back'}</h1>
          <p>Your learning details and attendance, all in one place.</p>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="student-summary-grid">
          <article className="stat-card">
            <span className="stat-icon"><Mail size={20} /></span>
            <div><p className="stat-label">Email address</p><p className="stat-value stat-value-small">{user?.email ?? '—'}</p></div>
          </article>
          <article className="stat-card">
            <span className="stat-icon stat-icon-violet"><Users size={20} /></span>
            <div><p className="stat-label">Batch</p><p className="stat-value stat-value-small">{user?.batch || 'Not assigned'}</p></div>
          </article>
        </div>

        <section className="content-card">
          <div className="section-heading">
            <div><span className="section-icon"><CalendarDays size={18} /></span><h2>Attendance history</h2></div>
            <span className="subtle-text">{attendance.length} recent records</span>
          </div>
          {attendance.length === 0 ? (
            <div className="empty-state">No attendance records have been recorded for your account yet.</div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Date</th><th>Batch</th><th>Method</th><th>Status</th></tr></thead>
                <tbody>
                  {attendance.map((record) => (
                    <tr key={record._id}>
                      <td>{new Date(record.markedAt).toLocaleString()}</td>
                      <td>{record.batch}</td>
                      <td>{record.method}</td>
                      <td><span className={`status-pill ${record.status === 'Present' ? 'status-present' : 'status-absent'}`}>{record.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

export default StudentDashboard
