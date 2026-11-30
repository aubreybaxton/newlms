import { useEffect, useState } from 'react'
import { BookOpenCheck, CalendarCheck2, GraduationCap } from 'lucide-react'
import { Card, Chip, Spinner } from '@heroui/react'
import { useOutletContext } from 'react-router-dom'
import StatCard from '../components/StatCard'
import { useStudentStore } from '../store/useStudentStore'

function StudentOverview() {
  const { user } = useOutletContext()
  const courses = useStudentStore((state) => state.courses)
  const attendance = useStudentStore((state) => state.attendance)
  const fetchOverview = useStudentStore((state) => state.fetchOverview)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchOverview()
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchOverview])

  const stats = [
    { label: 'Enrolled courses', value: isLoading ? '—' : courses.length, note: 'Your assigned learning', icon: BookOpenCheck, tone: 'blue' },
    { label: 'Attendance records', value: isLoading ? '—' : attendance.length, note: 'Recorded check-ins', icon: CalendarCheck2, tone: 'green' },
    { label: 'Your batch', value: user?.batch || '—', note: 'Assigned cohort', icon: GraduationCap, tone: 'violet' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">STUDENT PORTAL</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome{user?.name ? `, ${user.name}` : ' back'}</h1>
        <p className="mt-2 text-sm text-slate-600">Your learning dashboard and progress at a glance.</p>
      </div>
      {error && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}
      {isLoading ? (
        <div className="grid min-h-40 place-items-center gap-3 text-sm text-slate-500" role="status"><Spinner color="accent" />Loading your dashboard…</div>
      ) : (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Student overview">
          {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
        </section>
      )}
      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="p-5">
          <h2 className="font-semibold text-slate-900">Your learning space</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Use Courses to review your enrollment, and Attendance to scan a class QR code when your teacher opens check-in.</p>
        </Card.Content>
      </Card>
    </div>
  )
}

export default StudentOverview
