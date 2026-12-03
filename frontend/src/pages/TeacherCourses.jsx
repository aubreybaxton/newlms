import { useState } from 'react'
import { BookOpenCheck, CalendarClock, Camera, Check, CirclePlay, CircleStop, Clock3, Video, ShieldHalf } from 'lucide-react'
import { Button, Card, Chip, Tooltip } from '@heroui/react'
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
            const courseBatches = batches.filter((batch) =>
              (batch.courseId && String(batch.courseId) === String(course._id)) || batch.course === course.courseName,
            )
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
                    <div className="grid gap-4 xl:grid-cols-2">
                      {courseBatches.map((batch) => {
                        const scheduledAt = new Date(batch.scheduledAt)
                        const attendanceOpen = isAttendanceOpen(batch, now)
                        const windowOpen = batch.isActive
                          && scheduledAt.getTime() <= now
                          && now < scheduledAt.getTime() + 60 * 60 * 1000
                        const status = getBatchStatus(batch, now)
                        const startKey = `start:${batch._id}`
                        const endKey = `end:${batch._id}`
                        const attendanceKey = `attendance:${batch._id}`
                        return (
                          <Card className="border border-slate-200 bg-slate-50/40 shadow-none transition hover:border-blue-200 hover:bg-white hover:shadow-md" key={batch._id}>
                            <Card.Content className="flex h-full flex-col justify-between gap-4 p-4 sm:p-5">
                              <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                  <div className="grid size-11 shrink-0 content-center justify-items-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700">
                                    <span className="text-[10px] font-bold uppercase tracking-wide">
                                      {scheduledAt.toLocaleDateString(undefined, { month: 'short' })}
                                    </span>
                                    <span className="text-base font-bold leading-4">
                                      {scheduledAt.toLocaleDateString(undefined, { day: 'numeric' })}
                                    </span>
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <h3 className="truncate font-semibold text-slate-900">{batch.batch}</h3>
                                      <Chip size="sm" color={status.color} variant="soft">{status.label}</Chip>
                                    </div>
                                    <div className="mt-2 grid gap-1 text-xs text-slate-500">
                                      <p className="flex items-center gap-1.5">
                                        <CalendarClock size={14} className="shrink-0 text-slate-400" />
                                        <span>Scheduled {scheduledAt.toLocaleString()}</span>
                                      </p>
                                      <p className="flex items-center gap-1.5">
                                        <Clock3 size={14} className="shrink-0 text-slate-400" />
                                        <span>
                                          {batch.classEndedAt
                                            ? `Ended ${new Date(batch.classEndedAt).toLocaleString()}`
                                            : `Attendance closes ${new Date(batch.attendanceWindowEndsAt).toLocaleString()}`}
                                        </span>
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {attendanceOpen && batch.qrCodeDataUrl && (
                                  <div className="flex flex-col items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5 sm:flex-row">
                                    <img
                                      className="size-36 shrink-0 rounded-lg bg-white p-1.5 shadow-sm"
                                      src={batch.qrCodeDataUrl}
                                      alt={`Attendance QR code for ${course.courseName}, ${batch.batch}`}
                                    />
                                    <div className="text-center sm:text-left">
                                      <strong className="text-sm text-slate-900">Attendance is enabled</strong>
                                      <p className="mt-1 text-xs leading-5 text-slate-600">
                                        Students in this course and batch can scan this code until one hour after the scheduled start. Disable it here to close check-in early.
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3">
                                <Tooltip delay={0}>

                                  <Button className="bg-green-600 hover:bg-green-700"
                                    type="button"
                                    size="sm"
                                    onPress={() => updateBatch(batch._id, 'start')} 
                                    isDisabled={Boolean(batch.classStartedAt) || !batch.isActive || workingId === startKey}
                                    isPending={workingId === startKey}
                                  >
                                    <Video />
                                  </Button>
                                  <Tooltip.Content showArrow>
                                    <Tooltip.Arrow />
                                    Live class
                                  </Tooltip.Content>
                                </Tooltip>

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
                                {/* <Button
                                  type="button"
                                  size="sm"
                                  variant={batch.classEndedAt ? 'secondary' : 'danger-soft'}
                                  onPress={() => updateBatch(batch._id, 'end')}
                                  isDisabled={!batch.classStartedAt || Boolean(batch.classEndedAt) || !batch.isActive || workingId === endKey}
                                  isPending={workingId === endKey}
                                >
                                  <CircleStop size={16} />{batch.classEndedAt ? 'Class ended' : 'End class'}
                                </Button> */}

                              </div>
                            </Card.Content>
                          </Card>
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
