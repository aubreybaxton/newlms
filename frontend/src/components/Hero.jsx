import { useEffect, useMemo, useState } from 'react'
import { BookOpenCheck, CalendarDays, CalendarCheck2, CircleCheck, UsersRound } from 'lucide-react'
import { Card, Chip, ProgressBar } from '@heroui/react'
import QuickAccess from './QuickAccess'
import StatCard from './StatCard'
import { useAdminStore } from '../store/useAdminStore'

function Hero() {
  const summary = useAdminStore((state) => state.summary)
  const attendance = useAdminStore((state) => state.recentAttendance)
  const fetchDashboardSummary = useAdminStore((state) => state.fetchDashboardSummary)
  const [error, setError] = useState('')
  const [currentDate] = useState(() => new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }))

  useEffect(() => {
    fetchDashboardSummary()
      .catch((requestError) => setError(requestError.message))
  }, [fetchDashboardSummary])

  const attendanceTotal = (summary?.presentToday ?? 0) + (summary?.absentToday ?? 0)
  const presentPercentage = attendanceTotal
    ? Math.round((summary.presentToday / attendanceTotal) * 100)
    : 0
  const stats = [
    { label: 'Total students', value: summary?.totalStudents ?? '—', note: 'Across all batches', icon: UsersRound, tone: 'blue' },
    { label: 'Present today', value: summary?.presentToday ?? '—', note: 'Checked in so far', icon: CircleCheck, tone: 'green' },
    { label: 'Absent today', value: summary?.absentToday ?? '—', note: 'Attendance follow-up', icon: CalendarCheck2, tone: 'amber' },
    { label: 'Attendance records', value: attendanceTotal || '—', note: 'Marks recorded today', icon: BookOpenCheck, tone: 'violet' },
  ]

  const recentActivity = useMemo(() => attendance.slice(0, 4), [attendance])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">YOUR WORKSPACE</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-600">Here’s what’s happening across your learning community today.</p>
        </div>
        <Chip className="w-fit" variant="soft"><CalendarDays size={15} />{currentDate}</Chip>
      </div>

      {error && <Chip color="danger" variant="soft" role="alert">{error}</Chip>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="LMS statistics">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <StatCard key={label} label={label} value={value} note={note} icon={Icon} tone={tone} />
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <Card className="border border-slate-200 shadow-sm">
          <Card.Content className="p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><CalendarCheck2 size={18} /></span><h2 className="font-semibold text-slate-900">Attendance overview</h2></div>
              <Chip color="accent" variant="soft">Today</Chip>
            </div>
            <div className="mb-4 flex items-baseline gap-2">
              <strong className="text-4xl font-bold tracking-tight text-slate-900">{attendanceTotal ? `${presentPercentage}%` : '—'}</strong>
              <span className="text-sm text-slate-500">attendance rate</span>
            </div>
            <ProgressBar aria-label="Attendance rate" value={presentPercentage} maxValue={100} color="success" size="sm" className="w-full">
              <ProgressBar.Track className="h-2 rounded-full bg-rose-100">
                <ProgressBar.Fill className="rounded-full bg-emerald-500" />
              </ProgressBar.Track>
            </ProgressBar>
            <div className="mt-5 flex justify-between gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-2"><i className="size-2 rounded-full bg-emerald-500" />Present <b>{summary?.presentToday ?? '—'}</b></span>
              <span className="flex items-center gap-2"><i className="size-2 rounded-full bg-rose-500" />Absent <b>{summary?.absentToday ?? '—'}</b></span>
            </div>
          </Card.Content>
        </Card>

        <Card className="border border-slate-200 shadow-sm">
          <Card.Content className="p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-700"><BookOpenCheck size={18} /></span><h2 className="font-semibold text-slate-900">Recent attendance</h2></div>
              <Chip color="success" variant="soft">Latest activity</Chip>
            </div>
          {recentActivity.length === 0 ? (
            <div className="grid min-h-32 place-items-center text-sm text-slate-500">No attendance has been recorded yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivity.map((item) => (
                <div className="flex min-w-0 items-center gap-3 py-3" key={item._id}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">{item.student?.slice(0, 1)?.toUpperCase() ?? '?'}</span>
                  <div className="min-w-0 flex-1"><strong className="block truncate text-sm font-medium text-slate-800">{item.student}</strong><span className="text-xs text-slate-500">{item.batch || 'Batch not set'}</span></div>
                  <Chip color={item.status === 'Present' ? 'success' : 'danger'} variant="soft">{item.status}</Chip>
                  <time className="hidden text-xs text-slate-500 sm:block">{new Date(item.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                </div>
              ))}
            </div>
          )}
          </Card.Content>
        </Card>
      </div>

      <QuickAccess />
    </div>
  )
}

export default Hero
