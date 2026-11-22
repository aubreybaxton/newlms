import { useEffect, useMemo, useState } from 'react'
import { BookOpenCheck, CalendarDays, CalendarCheck2, CircleCheck, UsersRound } from 'lucide-react'
import QuickAccess from './QuickAccess'
import { apiRequest } from '../utility/api'

function Hero() {
  const [summary, setSummary] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [error, setError] = useState('')
  const [currentDate] = useState(() => new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }))

  useEffect(() => {
    Promise.all([apiRequest('/admin/summary'), apiRequest('/admin/attendance')])
      .then(([dashboardSummary, attendanceResult]) => {
        setSummary(dashboardSummary)
        setAttendance(attendanceResult.attendance)
      })
      .catch((requestError) => setError(requestError.message))
  }, [])

  const attendanceTotal = (summary?.presentToday ?? 0) + (summary?.absentToday ?? 0)
  const presentPercentage = attendanceTotal
    ? Math.round((summary.presentToday / attendanceTotal) * 100)
    : 0
  const stats = [
    { label: 'Total students', value: summary?.totalStudents ?? '—', icon: UsersRound, tone: 'blue' },
    { label: 'Present today', value: summary?.presentToday ?? '—', icon: CircleCheck, tone: 'green' },
    { label: 'Absent today', value: summary?.absentToday ?? '—', icon: CalendarCheck2, tone: 'amber' },
    { label: 'Attendance records', value: attendanceTotal || '—', icon: BookOpenCheck, tone: 'violet' },
  ]

  const recentActivity = useMemo(() => attendance.slice(0, 4), [attendance])

  return (
    <div className="page-stack">
      <div className="page-heading page-heading-row">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Welcome back</h1>
          <p>Here’s what’s happening across your learning community.</p>
        </div>
        <div className="date-chip"><CalendarDays size={17} /><span>{currentDate}</span></div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="stats-grid" aria-label="LMS statistics">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <span className={`stat-icon stat-icon-${tone}`}><Icon size={20} /></span>
            <div><p className="stat-label">{label}</p><p className="stat-value">{value}</p></div>
          </article>
        ))}
      </section>

      <div className="dashboard-panels">
        <section className="content-card attendance-overview">
          <div className="section-heading">
            <div><span className="section-icon"><CalendarCheck2 size={18} /></span><h2>Attendance overview</h2></div>
            <span className="subtle-text">Today</span>
          </div>
          <div className="attendance-total">
            <strong>{attendanceTotal ? `${presentPercentage}%` : '—'}</strong>
            <span>present</span>
          </div>
          <div className="progress-track" aria-label={`${presentPercentage}% present`}>
            <span style={{ width: `${presentPercentage}%` }} />
          </div>
          <div className="legend-row">
            <span><i className="legend-dot legend-present" />Present <b>{summary?.presentToday ?? '—'}</b></span>
            <span><i className="legend-dot legend-absent" />Absent <b>{summary?.absentToday ?? '—'}</b></span>
          </div>
        </section>

        <section className="content-card activity-card">
          <div className="section-heading">
            <div><span className="section-icon section-icon-violet"><BookOpenCheck size={18} /></span><h2>Recent attendance</h2></div>
            <span className="subtle-text">Latest activity</span>
          </div>
          {recentActivity.length === 0 ? (
            <div className="empty-state">No attendance has been recorded yet.</div>
          ) : (
            <div className="activity-list">
              {recentActivity.map((item) => (
                <div className="activity-item" key={item._id}>
                  <span className="activity-avatar">{item.student?.slice(0, 1)?.toUpperCase() ?? '?'}</span>
                  <div className="activity-person"><strong>{item.student}</strong><span>{item.batch || 'Batch not set'}</span></div>
                  <span className={`status-pill ${item.status === 'Present' ? 'status-present' : 'status-absent'}`}>{item.status}</span>
                  <time>{new Date(item.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <QuickAccess />
    </div>
  )
}

export default Hero
