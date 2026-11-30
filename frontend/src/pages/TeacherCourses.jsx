import { useState } from 'react'
import { BookOpenCheck, CalendarClock, Camera, Check, CirclePlay, CircleStop, Clock3 } from 'lucide-react'
import { Button, Card, Chip } from '@heroui/react'
import { useOutletContext } from 'react-router-dom'
import { useTeacherStore } from '../store/useTeacherStore'

function isAttendanceOpen(batch, now) {
  const startsAt = new Date(batch.scheduledAt).getTime()
  return batch.isActive
    && Boolean(batch.classStartedAt)
    && !batch.classEndedAt
    && batch.attendanceEnabled
    && !batch.attendanceDisabledAt
    && startsAt <= now
    && now < startsAt + 60 * 60 * 1000
}

function getBatchStatus(batch, now) {
  if (!batch.isActive) return { label: 'Inactive', color: 'danger' }
  if (batch.classEndedAt) return { label: 'Class ended', color: 'default' }
  const startsAt = new Date(batch.scheduledAt).getTime()
  if (startsAt > now) return { label: 'Scheduled', color: 'default' }
  const windowOpen = startsAt <= now && now < startsAt + 60 * 60 * 1000
  if (!windowOpen) return { label: 'Attendance closed', color: 'default' }
  if (isAttendanceOpen(batch, now)) return { label: 'Attendance open', color: 'success' }
  if (batch.classStartedAt) return { label: 'Class started', color: 'accent' }
  return { label: 'Ready to start', color: 'accent' }
}

function TeacherCourses() {
  const { now } = useOutletContext()
  const courses = useTeacherStore((state) => state.courses)
  const batches = useTeacherStore((state) => state.batches)
  const startClass = useTeacherStore((state) => state.startClass)
  const endClass = useTeacherStore((state) => state.endClass)
  const toggleAttendance = useTeacherStore((state) => state.toggleAttendance)
  const [workingId, setWorkingId] = useState('')
  const [error, setError] = useState('')

  async function updateBatch(batchId, action, enabled) {
    setWorkingId(`${action}:${batchId}`)
    setError('')
    try {
      if (action === 'start') {
        await startClass(batchId)
      } else if (action === 'end') {
        await endClass(batchId)
      } else {
        await toggleAttendance(batchId, enabled)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setWorkingId('')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">TEACHING</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">My courses</h1>
        <p className="mt-2 text-sm text-slate-600">Manage classes and attendance for courses assigned to you.</p>
      </div>
      {error && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}
      {courses.length === 0 ? (
        <Card className="border border-slate-200 shadow-sm"><Card.Content className="grid min-h-40 place-items-center text-center text-sm text-slate-500">No courses have been assigned to your account yet.</Card.Content></Card>
      ) : (
        <div className="space-y-5">
          {courses.map((course) => {
            const courseBatches = batches.filter((batch) => batch.course === course.courseName)
            return (
              <Card className="border border-slate-200 shadow-sm" key={course._id}>
                <Card.Content className="p-5">
                  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><BookOpenCheck size={19} /></span><div><h2 className="font-semibold text-slate-900">{course.courseName}</h2><p className="mt-1 text-sm text-slate-500">{course.duration}</p></div></div>
                    <Chip variant="soft">{courseBatches.length} {courseBatches.length === 1 ? 'class' : 'classes'}</Chip>
                  </div>
                  {courseBatches.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No batches have been scheduled for this course.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {courseBatches.map((batch) => {
                        const attendanceOpen = isAttendanceOpen(batch, now)
                        const windowOpen = batch.isActive
                          && new Date(batch.scheduledAt).getTime() <= now
                          && now < new Date(batch.scheduledAt).getTime() + 60 * 60 * 1000
                        const status = getBatchStatus(batch, now)
                        const startKey = `start:${batch._id}`
                        const endKey = `end:${batch._id}`
                        const attendanceKey = `attendance:${batch._id}`
                        return (
                          <article className="grid gap-4 py-4 lg:grid-cols-[1fr_auto]" key={batch._id}>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2"><h3 className="font-medium text-slate-900">{batch.batch}</h3><Chip size="sm" color={status.color} variant="soft">{status.label}</Chip></div>
                              <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><CalendarClock size={14} />Scheduled {new Date(batch.scheduledAt).toLocaleString()}</p>
                              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500"><Clock3 size={14} />{batch.classEndedAt ? `Ended ${new Date(batch.classEndedAt).toLocaleString()}` : `Attendance closes ${new Date(batch.attendanceWindowEndsAt).toLocaleString()}`}</p>
                            </div>
                            <div className="flex flex-wrap items-start gap-2 lg:justify-end">
                              <Button
                                type="button"
                                size="sm"
                                variant={batch.classStartedAt ? 'secondary' : 'primary'}
                                onPress={() => updateBatch(batch._id, 'start')}
                                isDisabled={Boolean(batch.classStartedAt) || !batch.isActive || workingId === startKey}
                                isPending={workingId === startKey}
                              >
                                <CirclePlay size={16} />{batch.classStartedAt ? 'Class started' : 'Start class'}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={attendanceOpen ? 'secondary' : 'primary'}
                                onPress={() => updateBatch(batch._id, 'attendance', !attendanceOpen)}
                                isDisabled={!batch.classStartedAt || Boolean(batch.classEndedAt) || !windowOpen || workingId === attendanceKey}
                                isPending={workingId === attendanceKey}
                              >
                                {attendanceOpen ? <Check size={16} /> : <Camera size={16} />}
                                {attendanceOpen ? 'Disable attendance' : 'Enable attendance'}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={batch.classEndedAt ? 'secondary' : 'danger-soft'}
                                onPress={() => updateBatch(batch._id, 'end')}
                                isDisabled={!batch.classStartedAt || Boolean(batch.classEndedAt) || !batch.isActive || workingId === endKey}
                                isPending={workingId === endKey}
                              >
                                <CircleStop size={16} />{batch.classEndedAt ? 'Class ended' : 'End class'}
                              </Button>
                            </div>
                            {attendanceOpen && batch.qrCodeDataUrl && (
                              <div className="flex flex-col items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 lg:col-span-2 lg:flex-row">
                                <img className="size-48 rounded-lg bg-white p-2" src={batch.qrCodeDataUrl} alt={`Attendance QR code for ${course.courseName}, ${batch.batch}`} />
                                <div className="text-center lg:text-left"><strong className="text-sm text-slate-900">Attendance is enabled</strong><p className="mt-1 max-w-md text-xs leading-5 text-slate-600">Students in this course and batch can scan this code until one hour after the scheduled start. Disable it here to close check-in early.</p></div>
                              </div>
                            )}
                          </article>
                        )
                      })}
                    </div>
                  )}
                </Card.Content>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default TeacherCourses
