import { BookOpenCheck, CalendarClock, CalendarCheck2 } from 'lucide-react'
import { Card, Chip } from '@heroui/react'
import { useOutletContext } from 'react-router-dom'
import StatCard from '../components/StatCard'
import { useTeacherStore } from '../store/useTeacherStore'

function TeacherOverview() {
  const { user, now } = useOutletContext()
  const courses = useTeacherStore((state) => state.courses)
  const batches = useTeacherStore((state) => state.batches)
  const upcoming = batches.filter((batch) => new Date(batch.scheduledAt).getTime() >= now)
  const openCount = batches.filter((batch) => {
    const startsAt = new Date(batch.scheduledAt).getTime()
    return batch.isActive
      && batch.classStartedAt
      && !batch.classEndedAt
      && batch.attendanceEnabled
      && !batch.attendanceDisabledAt
      && startsAt <= now
      && now < startsAt + 60 * 60 * 1000
  }).length
  const stats = [
    { label: 'Assigned courses', value: courses.length, note: 'Your teaching portfolio', icon: BookOpenCheck, tone: 'blue' },
    { label: 'Upcoming classes', value: upcoming.length, note: 'Scheduled batches', icon: CalendarClock, tone: 'violet' },
    { label: 'Attendance open', value: openCount, note: 'Students can scan now', icon: CalendarCheck2, tone: 'green' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">TEACHER PORTAL</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome{user?.name ? `, ${user.name}` : ' back'}</h1>
        <p className="mt-2 text-sm text-slate-600">Your assigned courses and upcoming classes at a glance.</p>
      </div>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Teacher overview">
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </section>
      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold text-slate-900">Upcoming classes</h2><Chip variant="soft">{upcoming.length} scheduled</Chip></div>
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No upcoming classes are scheduled for your assigned courses.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcoming.slice(0, 5).map((batch) => (
                <article className="flex flex-wrap items-center justify-between gap-3 py-3" key={batch._id}>
                  <div><strong className="block text-sm text-slate-900">{batch.course}</strong><span className="mt-1 block text-xs text-slate-500">{batch.batch}</span></div>
                  <Chip color="accent" variant="soft"><CalendarClock size={14} />{new Date(batch.scheduledAt).toLocaleString()}</Chip>
                </article>
              ))}
            </div>
          )}
        </Card.Content>
      </Card>
    </div>
  )
}

export default TeacherOverview
