import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, CircleCheck, Download, Search, UsersRound, XCircle } from 'lucide-react'
import { apiRequest } from '../utility/api'
import { downloadCsv } from '../utility/csv'
import { getStudentCourses } from '../utility/studentCourses'

function isToday(value, today) {
  const date = new Date(value)
  return date.getFullYear() === today.getFullYear()
    && date.getMonth() === today.getMonth()
    && date.getDate() === today.getDate()
}

function Attendance() {
  const [students, setStudents] = useState([])
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [today] = useState(() => new Date())
  const currentDate = today.toLocaleDateString(undefined, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  useEffect(() => {
    Promise.all([apiRequest('/admin/students'), apiRequest('/admin/attendance')])
      .then(([studentResult, attendanceResult]) => {
        setStudents(studentResult.students)
        setRecords(attendanceResult.attendance)
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setIsLoading(false))
  }, [])

  const latestToday = useMemo(() => {
    const latest = new Map()
    records.filter((record) => isToday(record.markedAt, today)).forEach((record) => {
      if (!latest.has(record.student)) latest.set(record.student, record)
    })
    return latest
  }, [records, today])

  const presentCount = [...latestToday.values()].filter((item) => item.status === 'Present').length
  const absentCount = [...latestToday.values()].filter((item) => item.status === 'Absent').length
  const term = search.trim().toLowerCase()
  const visibleStudents = students.filter((student) =>
    [student.name, student.email, ...getStudentCourses(student.cours), student.batch]
      .some((value) => value?.toLowerCase().includes(term)),
  )

  function exportAttendance() {
    downloadCsv('newlms-attendance.csv', [
      ['Name', 'Email', 'Courses', 'Batch', 'Status', 'Marked at'],
      ...visibleStudents.map((student) => {
        const record = latestToday.get(student.name)
        return [
          student.name,
          student.email,
          getStudentCourses(student.cours).join('; '),
          student.batch,
          record?.status ?? 'Not marked',
          record ? new Date(record.markedAt).toLocaleString() : '',
        ]
      }),
    ])
  }

  return (
    <div className="page-stack">
      <div className="page-heading page-heading-row">
        <div><p className="eyebrow">TRACKING</p><h1>Attendance</h1><p>Review the latest attendance activity by student.</p></div>
        <div className="date-chip"><CalendarDays size={17} /><span>{currentDate}</span></div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="stats-grid attendance-stats">
        <article className="stat-card"><span className="stat-icon stat-icon-blue"><UsersRound size={20} /></span><div><p className="stat-label">Total students</p><p className="stat-value">{isLoading ? '—' : students.length}</p></div></article>
        <article className="stat-card"><span className="stat-icon stat-icon-green"><CircleCheck size={20} /></span><div><p className="stat-label">Present today</p><p className="stat-value">{presentCount}</p></div></article>
        <article className="stat-card"><span className="stat-icon stat-icon-amber"><XCircle size={20} /></span><div><p className="stat-label">Absent today</p><p className="stat-value">{absentCount}</p></div></article>
      </section>

      <section className="content-card">
        <div className="section-heading student-list-heading">
          <div><span className="section-icon"><CalendarDays size={18} /></span><div><h2>Student attendance</h2><p className="subtle-text">{latestToday.size} students marked today</p></div></div>
          <div className="table-actions">
            <label className="search-field"><Search size={17} /><input aria-label="Search attendance" placeholder="Search students…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
            <button className="secondary-button" type="button" onClick={exportAttendance} disabled={!students.length}><Download size={17} /><span>Export</span></button>
          </div>
        </div>

        {isLoading ? <div className="empty-state" role="status">Loading attendance…</div> : (
          visibleStudents.length === 0 ? <div className="empty-state">No students match your search.</div> : (
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Student</th><th>Courses</th><th>Batch</th><th>Today</th><th>Last marked</th></tr></thead>
                <tbody>
                  {visibleStudents.map((student) => {
                    const record = latestToday.get(student.name)
                    return (
                      <tr key={student._id}>
                        <td><div className="student-cell"><span className="table-avatar">{student.name?.slice(0, 1)?.toUpperCase()}</span><div><strong>{student.name}</strong><span>{student.email}</span></div></div></td>
                        <td>{getStudentCourses(student.cours).join(', ') || '—'}</td>
                        <td>{student.batch || '—'}</td>
                        <td>{record ? <span className={`status-pill ${record.status === 'Present' ? 'status-present' : 'status-absent'}`}>{record.status}</span> : <span className="status-pill status-neutral">Not marked</span>}</td>
                        <td>{record ? new Date(record.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        )}
      </section>
    </div>
  )
}

export default Attendance
