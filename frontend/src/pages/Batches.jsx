import { useEffect, useMemo, useState } from 'react'
import { CalendarDate, Time } from '@internationalized/date'
import { Button, Calendar, Card, Checkbox, Chip, DateField, DatePicker, Input, Label, ListBox, Select, Spinner, TimeField } from '@heroui/react'
import { CalendarCheck2, CalendarClock, CalendarDays, Clock3, GraduationCap, Layers, Link2, MapPin, Pencil, Plus, Search, ShieldCheck, Sparkles, Trash2, UsersRound, X } from 'lucide-react'
import CustomModal from '../components/CustomModal'
import StatCard from '../components/StatCard'
import { useAdminStore } from '../store/useAdminStore'

function toCalendarDate(date) {
  return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
}

function toTimeValue(date) {
  return new Time(date.getHours(), date.getMinutes())
}

const emptyForm = {
  course: '',
  batchname: '',
  period: 'morning',
  teacherId: '',
  mode: 'offline',
  room: '',
  meetingLink: '',
  isActive: true,
  enrolledStudents: [],
  startDate: null,
  endDate: null,
  startTime: null,
  endTime: null,
}

function combineDateTime(dateValue, timeValue) {
  if (!dateValue || !timeValue) return null
  return new Date(
    dateValue.year,
    dateValue.month - 1,
    dateValue.day,
    timeValue.hour,
    timeValue.minute,
    timeValue.second ?? 0,
  )
}

function BatchDatePicker({ label, value, onChange, minValue }) {
  return (
    <DatePicker value={value} onChange={onChange} minValue={minValue} isRequired>
      <Label>{label}</Label>
      <DateField.Group fullWidth>
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger>
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <DatePicker.Popover>
        <Calendar aria-label={label}>
          <Calendar.Header>
            <Calendar.NavButton slot="previous" />
            <Calendar.Heading />
            <Calendar.NavButton slot="next" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(date) => <Calendar.Cell date={date} />}
            </Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  )
}

function BatchTimeField({ label, value, onChange }) {
  return (
    <TimeField value={value} onChange={onChange} isRequired>
      <Label>{label}</Label>
      <TimeField.Group fullWidth>
        <TimeField.Input>
          {(segment) => <TimeField.Segment segment={segment} />}
        </TimeField.Input>
      </TimeField.Group>
    </TimeField>
  )
}

const periodOptions = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
]

const modeOptions = [
  { value: 'offline', label: 'Offline' },
  { value: 'online', label: 'Online' },
  { value: 'hybrid', label: 'Hybrid' },
]

const filters = ['All', 'Scheduled', 'Live', 'Expired']
const attendanceWindowMs = 60 * 60 * 1000

function getBatchName(item) {
  return item.batchname ?? item.batch ?? ''
}

function getCourseName(item) {
  return item.course?.courseName ?? item.course ?? ''
}

function getCourseId(item) {
  return item.course?._id ?? item.course ?? ''
}

function getBatchStart(item) {
  return item.batchStart ?? item.scheduledAt
}

function getBatchEnd(item) {
  return item.batchEnd ?? item.endsAt
}

function toDayTimestamp(value) {
  const date = new Date(value)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function getBatchStatus(item, now) {
  if (!item.isActive || item.classEndedAt) return 'Expired'
  const startValue = getBatchStart(item)
  const endValue = getBatchEnd(item)
  const todayDay = toDayTimestamp(now)
  const startDay = toDayTimestamp(startValue)
  const endDay = toDayTimestamp(endValue || new Date(new Date(startValue).getTime() + attendanceWindowMs))
  if (todayDay >= startDay && todayDay <= endDay) return 'Live'
  if (todayDay < startDay) return 'Scheduled'
  return 'Expired'
}

function formatDate(value, options) {
  return new Date(value).toLocaleDateString(undefined, options)
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function Batches() {
  const courses = useAdminStore((state) => state.courses)
  const batches = useAdminStore((state) => state.batches)
  const teachers = useAdminStore((state) => state.teachers)
  const students = useAdminStore((state) => state.students)
  const fetchBatchesAndCourses = useAdminStore((state) => state.fetchBatchesAndCourses)
  const createBatch = useAdminStore((state) => state.createBatch)
  const updateBatch = useAdminStore((state) => state.updateBatch)
  const deleteBatch = useAdminStore((state) => state.deleteBatch)
  const [form, setForm] = useState(emptyForm)
  const [studentSearch, setStudentSearch] = useState('')
  const [editingBatch, setEditingBatch] = useState(null)
  const [viewingBatch, setViewingBatch] = useState(null)
  const [deletingBatchId, setDeletingBatchId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let active = true
    fetchBatchesAndCourses()
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchBatchesAndCourses])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.course) {
      setError('Choose a course for this batch.')
      return
    }
    if (!form.batchname.trim()) {
      setError('Enter a batch name.')
      return
    }
    if (!form.period) {
      setError('Choose a period for this batch.')
      return
    }

    const batchStart = combineDateTime(form.startDate, form.startTime)
    const batchEnd = combineDateTime(form.endDate, form.endTime)
    if (!batchStart || !batchEnd || Number.isNaN(batchStart.getTime()) || Number.isNaN(batchEnd.getTime())) {
      setError('Enter both a valid start and end date and time.')
      return
    }
    if (batchEnd <= batchStart) {
      setError('The batch end date and time must be after its start.')
      return
    }

    setIsSaving(true)

    try {
      const payload = {
        course: form.course,
        batchname: form.batchname.trim(),
        period: form.period,
        teacherId: form.teacherId,
        mode: form.mode,
        room: form.mode === 'online' ? '' : form.room.trim(),
        meetingLink: form.mode === 'offline' ? '' : form.meetingLink.trim(),
        isActive: form.isActive,
        enrolledStudents: form.enrolledStudents,
        batchStart: batchStart.toISOString(),
        batchEnd: batchEnd.toISOString(),
      }
      if (editingBatch) {
        await updateBatch(editingBatch._id, payload)
      } else {
        await createBatch(payload)
      }
      setEditingBatch(null)
      setForm(emptyForm)
      setStudentSearch('')
      setFilter('All')
      setSearch('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  function startEditBatch(item) {
    const start = new Date(getBatchStart(item))
    const rawEnd = getBatchEnd(item)
    const end = rawEnd ? new Date(rawEnd) : new Date(start.getTime() + 60 * 60 * 1000)
    setEditingBatch(item)
    setError('')
    setForm({
      course: getCourseId(item),
      batchname: getBatchName(item),
      period: item.period ?? 'morning',
      teacherId: item.teacher?._id ?? '',
      mode: item.mode ?? 'offline',
      room: item.room ?? '',
      meetingLink: item.meetingLink ?? '',
      isActive: item.isActive ?? true,
      enrolledStudents: Array.isArray(item.enrolledStudents)
        ? item.enrolledStudents.map((student) => (typeof student === 'string' ? student : student._id)).filter(Boolean)
        : [],
      startDate: toCalendarDate(start),
      endDate: toCalendarDate(end),
      startTime: toTimeValue(start),
      endTime: toTimeValue(end),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setEditingBatch(null)
    setForm(emptyForm)
    setStudentSearch('')
    setError('')
  }

  async function handleDeleteBatch(item) {
    const label = getBatchName(item)
    const courseName = getCourseName(item)
    if (!window.confirm(`Delete batch "${label}" for ${courseName}? This cannot be undone.`)) return

    setError('')
    setDeletingBatchId(item._id)
    try {
      await deleteBatch(item._id)
      if (editingBatch?._id === item._id) {
        setEditingBatch(null)
        setForm(emptyForm)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeletingBatchId(null)
    }
  }

  const filteredStudents = useMemo(() => {
    const term = studentSearch.trim().toLowerCase()
    if (!term) return students
    return students.filter((student) =>
      [student.name, student.email, student.batch].some((value) => value?.toLowerCase().includes(term)),
    )
  }, [studentSearch, students])

  const selectedStudentObjects = useMemo(() => {
    const selectedSet = new Set(form.enrolledStudents)
    return students.filter((student) => selectedSet.has(student._id))
  }, [form.enrolledStudents, students])

  const viewingStudents = useMemo(() => {
    if (!viewingBatch || !Array.isArray(viewingBatch.enrolledStudents)) return []
    const studentMap = new Map(students.map((student) => [student._id, student]))
    return viewingBatch.enrolledStudents
      .map((entry) => (typeof entry === 'string' ? studentMap.get(entry) ?? { _id: entry, name: 'Student', email: entry } : entry))
      .filter(Boolean)
  }, [students, viewingBatch])

  const counts = useMemo(() => {
    const totals = { Live: 0, Scheduled: 0, Expired: 0 }
    batches.forEach((item) => { totals[getBatchStatus(item, now)] += 1 })
    return totals
  }, [batches, now])

  const visibleBatches = useMemo(() => {
    const term = search.trim().toLowerCase()
    return batches.filter((item) => {
      const matchesFilter = filter === 'All' || getBatchStatus(item, now) === filter
      const matchesSearch = !term || `${getCourseName(item)} ${getBatchName(item)} ${item.mode ?? ''} ${item.room ?? ''}`.toLowerCase().includes(term)
      return matchesFilter && matchesSearch
    })
  }, [batches, filter, now, search])

  const stats = [
    { label: 'Total batches', value: batches.length, note: 'Across all courses', icon: Layers, tone: 'blue' },
    { label: 'Live now', value: counts.Live, note: 'Running today', icon: CalendarCheck2, tone: 'green' },
    { label: 'Upcoming', value: counts.Scheduled, note: 'Ready for the next class', icon: CalendarClock, tone: 'violet' },
  ]

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 px-6 py-7 text-white shadow-lg shadow-blue-950/10 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-10 size-44 rounded-full border border-white/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-blue-100">
              <ShieldCheck size={14} /> SUPERADMIN WORKSPACE
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Course batches</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">Plan class sessions, organize learners, and keep every course schedule in one place.</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs text-blue-50 sm:self-auto">
            <Sparkles size={16} className="text-amber-300" />
            <span>Attendance is available until 1 hour after class starts</span>
          </div>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Batch statistics">
        {stats.map((stat) => <StatCard key={stat.label} {...stat} value={isLoading ? '—' : stat.value} />)}
      </section>

      {error && <Chip className="w-full whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(350px,0.9fr)_minmax(0,1.1fr)]">
        <Card className="overflow-hidden border border-slate-200 shadow-sm">
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-white px-5 py-5 rounded-xl sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                  {editingBatch ? <Pencil size={18} /> : <Plus size={20} />}
                </span>
                <div>
                  <h2 className="font-semibold text-slate-900">{editingBatch ? 'Edit batch' : 'Create a batch'}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {editingBatch ? `Updating ${getBatchName(editingBatch)}` : 'Set up a course session and its attendance window.'}
                  </p>
                </div>
              </div>
              {editingBatch && (
                <Button type="button" size="sm" variant="tertiary" onPress={cancelEdit} isDisabled={isSaving}>
                  Cancel
                </Button>
              )}
            </div>
          </div>
          <Card.Content className="p-5 sm:p-6">
            <form className="grid gap-5" onSubmit={handleSubmit}>
              <Select
                placeholder="Choose a course"
                value={form.course || null}
                onChange={(course) => setForm((current) => ({ ...current, course: course ?? '' }))}
                isDisabled={isLoading || courses.length === 0}
                isRequired
              >
                <Label>Course</Label>
                <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {courses.map((course) => (
                      <ListBox.Item key={course._id} id={course._id} textValue={course.courseName}>
                        {course.courseName}<ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
                {!isLoading && courses.length === 0 && (
                  <p className="text-xs text-slate-500">Add a course first before creating a batch.</p>
                )}
              </Select>

              <div className="grid gap-2">
                <Label htmlFor="batch-name">Batch name</Label>
                <Input
                  id="batch-name"
                  placeholder="e.g. MERN-2026-M"
                  maxLength={20}
                  value={form.batchname}
                  onChange={(event) => setForm((current) => ({ ...current, batchname: event.target.value }))}
                  required
                />
                <span className="text-xs text-slate-500">Up to 20 characters. Use a clear name students and teachers will recognize.</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Select
                  placeholder="Choose a period"
                  value={form.period || null}
                  onChange={(period) => setForm((current) => ({ ...current, period: period ?? 'morning' }))}
                  isRequired
                >
                  <Label>Period</Label>
                  <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {periodOptions.map(({ value, label }) => (
                        <ListBox.Item key={value} id={value} textValue={label}>
                          {label}<ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>

                <Select
                  placeholder="Choose a mode"
                  value={form.mode || null}
                  onChange={(mode) => setForm((current) => ({ ...current, mode: mode ?? 'offline' }))}
                  isRequired
                >
                  <Label>Mode</Label>
                  <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {modeOptions.map(({ value, label }) => (
                        <ListBox.Item key={value} id={value} textValue={label}>
                          {label}<ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
              </div>

              {(form.mode === 'offline' || form.mode === 'hybrid') && (
                <div className="grid gap-2">
                  <Label htmlFor="batch-room">Room / Location</Label>
                  <Input
                    id="batch-room"
                    placeholder="e.g. Room 204, Lab B"
                    value={form.room}
                    onChange={(event) => setForm((current) => ({ ...current, room: event.target.value }))}
                  />
                </div>
              )}

              {(form.mode === 'online' || form.mode === 'hybrid') && (
                <div className="grid gap-2">
                  <Label htmlFor="batch-meeting-link">Meeting link</Label>
                  <Input
                    id="batch-meeting-link"
                    type="url"
                    placeholder="https://meet.google.com/..."
                    value={form.meetingLink}
                    onChange={(event) => setForm((current) => ({ ...current, meetingLink: event.target.value }))}
                  />
                </div>
              )}

              <Select
                placeholder="Unassigned"
                value={form.teacherId || null}
                onChange={(teacherId) => setForm((current) => ({ ...current, teacherId: teacherId ?? '' }))}
                isDisabled={isLoading}
              >
                <Label>Teacher</Label>
                <Select.Trigger><Select.Value /><Select.Indicator /></Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {teachers.map((teacher) => (
                      <ListBox.Item
                        key={teacher._id}
                        id={teacher._id}
                        textValue={teacher.name || teacher.email || 'Teacher account'}
                      >
                        {teacher.name || teacher.email || 'Teacher account'}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
                <p className="text-xs text-slate-500">
                  {teachers.length ? 'Assign a teacher account to this batch.' : 'No teacher accounts are available yet.'}
                </p>
              </Select>

              <fieldset className="grid gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <legend className="text-sm font-medium text-slate-700">Enroll students</legend>
                  <span className="text-xs font-medium text-blue-600">{form.enrolledStudents.length} selected</span>
                </div>
                <Input
                  type="search"
                  aria-label="Search students to enroll"
                  placeholder="Search students by name, email, or batch…"
                  value={studentSearch}
                  onChange={(event) => setStudentSearch(event.target.value)}
                  disabled={isLoading || students.length === 0}
                />
                {selectedStudentObjects.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStudentObjects.map((student) => (
                      <Chip
                        key={student._id}
                        size="sm"
                        color="accent"
                        variant="soft"
                        className="gap-1 pr-1"
                      >
                        <span className="max-w-36 truncate">{student.name || student.email}</span>
                        <button
                          type="button"
                          onClick={() => setForm((current) => ({
                            ...current,
                            enrolledStudents: current.enrolledStudents.filter((id) => id !== student._id),
                          }))}
                          className="rounded-full p-0.5 hover:bg-blue-200/60"
                          aria-label={`Remove ${student.name || student.email}`}
                        >
                          <X size={12} />
                        </button>
                      </Chip>
                    ))}
                  </div>
                )}
                {students.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                    {isLoading ? 'Loading students…' : 'No student accounts are available yet.'}
                  </p>
                ) : filteredStudents.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                    No students match "{studentSearch}".
                  </p>
                ) : (
                  <div className="grid max-h-44 gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
                    {filteredStudents.map((student) => (
                      <Checkbox
                        key={student._id}
                        className="min-w-0"
                        isSelected={form.enrolledStudents.includes(student._id)}
                        onChange={(isSelected) => setForm((current) => ({
                          ...current,
                          enrolledStudents: isSelected
                            ? [...current.enrolledStudents, student._id]
                            : current.enrolledStudents.filter((id) => id !== student._id),
                        }))}
                      >
                        <Checkbox.Content className="min-w-0">
                          <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
                          <div className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-medium text-slate-800">{student.name || 'Unnamed student'}</span>
                            <span className="block truncate text-[11px] text-slate-500">{student.email}{student.batch ? ` · ${student.batch}` : ''}</span>
                          </div>
                        </Checkbox.Content>
                      </Checkbox>
                    ))}
                  </div>
                )}
              </fieldset>

              <div className="grid gap-3 sm:grid-cols-2">
                <BatchDatePicker
                  label="Start date"
                  value={form.startDate}
                  onChange={(startDate) => setForm((current) => ({ ...current, startDate }))}
                />
                <BatchDatePicker
                  label="End date"
                  value={form.endDate}
                  minValue={form.startDate ?? undefined}
                  onChange={(endDate) => setForm((current) => ({ ...current, endDate }))}
                />
                <BatchTimeField
                  label="Start time"
                  value={form.startTime}
                  onChange={(startTime) => setForm((current) => ({ ...current, startTime }))}
                />
                <BatchTimeField
                  label="End time"
                  value={form.endTime}
                  onChange={(endTime) => setForm((current) => ({ ...current, endTime }))}
                />
                <p className="text-xs text-slate-500 sm:col-span-2">Attendance begins at the scheduled start and closes one hour after that time.</p>
              </div>

              <Checkbox
                isSelected={form.isActive}
                onChange={(isSelected) => setForm((current) => ({ ...current, isActive: isSelected }))}
              >
                <Checkbox.Content>
                  <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
                  <span className="text-xs font-medium text-slate-700">Batch is active</span>
                </Checkbox.Content>
              </Checkbox>

              <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-white text-blue-700 shadow-sm"><Clock3 size={16} /></span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">One-hour attendance window</p>
                  <p className="mt-1 text-xs leading-5 text-slate-600">The assigned teacher can start class and enable QR attendance. Check-in closes automatically one hour after the scheduled start.</p>
                </div>
              </div>

              <div className="flex gap-2">
                {editingBatch && (
                  <Button className="flex-1" type="button" variant="secondary" onPress={cancelEdit} isDisabled={isSaving}>
                    Cancel
                  </Button>
                )}
                <Button className="flex-1 shadow-sm shadow-blue-600/20" type="submit" isPending={isSaving} isDisabled={isLoading}>
                  {editingBatch ? <Pencil size={16} /> : <Plus size={17} />}
                  {isSaving ? (editingBatch ? 'Saving…' : 'Creating batch…') : editingBatch ? 'Save changes' : 'Create batch'}
                </Button>
              </div>
            </form>
          </Card.Content>
        </Card>

        <Card className="border border-slate-200 shadow-sm">
          <Card.Content className="p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700"><Layers size={19} /></span>
                  <div><h2 className="font-semibold text-slate-900">Batch schedule</h2><p className="mt-1 text-xs text-slate-500">{batches.length} scheduled {batches.length === 1 ? 'session' : 'sessions'}</p></div>
                </div>
                <Chip color="success" variant="soft">{counts.Live} live</Chip>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input className="min-w-0 flex-1" type="search" aria-label="Search batches" placeholder="Search course, batch, or room…" value={search} onChange={(event) => setSearch(event.target.value)} />
                <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1" role="group" aria-label="Filter batches">
                  {filters.map((item) => (
                    <Button key={item} type="button" size="sm" variant={filter === item ? 'secondary' : 'tertiary'} aria-pressed={filter === item} onPress={() => setFilter(item)}>{item}</Button>
                  ))}
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="grid min-h-56 place-items-center gap-3 text-sm text-slate-500" role="status"><Spinner color="accent" />Loading your schedule…</div>
            ) : visibleBatches.length === 0 ? (
              <div className="grid min-h-56 place-items-center content-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm"><Search size={20} /></span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{batches.length === 0 ? 'No batches yet' : 'No matching batches'}</p>
                  <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">{batches.length === 0 ? 'Create your first batch to start scheduling course sessions.' : 'Try a different search or status filter.'}</p>
                </div>
              </div>
            ) : (
              <div className="grid gap-3">
                {visibleBatches.map((item) => {
                  const batchStart = new Date(getBatchStart(item))
                  const rawEnd = getBatchEnd(item)
                  const batchEnd = rawEnd ? new Date(rawEnd) : null
                  const expiresAt = new Date(batchStart.getTime() + attendanceWindowMs)
                  const status = getBatchStatus(item, now)
                  const statusColor = status === 'Live' ? 'success' : status === 'Expired' ? 'default' : 'accent'
                  const label = getBatchName(item)
                  const courseName = getCourseName(item)
                  return (
                    <article className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-lg hover:shadow-slate-400/50 sm:p-5" key={item._id}>
                      <div className="flex items-start gap-4">
                        <div className="grid size-12 shrink-0 content-center justify-items-center rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700">
                          <span className="text-[10px] font-bold uppercase tracking-wide">{formatDate(batchStart, { month: 'short' })}</span>
                          <span className="text-lg font-bold leading-5">{formatDate(batchStart, { day: 'numeric' })}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold text-slate-900">{label}</h3>
                              {item.period && <Chip size="sm" variant="soft" className="capitalize">{item.period}</Chip>}
                              {item.mode && <Chip size="sm" variant="soft" className="capitalize">{item.mode}</Chip>}
                              <Chip size="sm" color={statusColor} variant="soft">{status}</Chip>
                            </div>
                            <div className="flex shrink-0 gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="tertiary"
                                onPress={() => startEditBatch(item)}
                                isDisabled={deletingBatchId === item._id}
                                aria-label={`Edit ${label}`}
                              >
                                <Pencil size={14} />
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="danger-soft"
                                onPress={() => handleDeleteBatch(item)}
                                isDisabled={deletingBatchId === item._id}
                                isPending={deletingBatchId === item._id}
                                aria-label={`Delete ${label}`}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </div>
                          <p className="mt-1 text-sm text-slate-600">{courseName}</p>
                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} />{formatDate(batchStart, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            <span className="inline-flex items-center gap-1.5"><Clock3 size={14} />{formatTime(batchStart)}{batchEnd ? ` – ${formatTime(batchEnd)}` : ''}</span>
                            <span className="inline-flex items-center gap-1.5"><GraduationCap size={14} />{item.teacher?.name ?? item.teacher?.email ?? 'Teacher not assigned'}</span>
                            {item.room && <span className="inline-flex items-center gap-1.5"><MapPin size={14} />{item.room}</span>}
                            {item.meetingLink && (
                              <a
                                href={item.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-blue-600 hover:underline"
                              >
                                <Link2 size={14} />Join link
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setViewingBatch(item)}
                              className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:text-blue-700 hover:underline"
                            >
                              <UsersRound size={14} />
                              {Array.isArray(item.enrolledStudents) ? item.enrolledStudents.length : 0} enrolled
                            </button>
                          </div>
                          {batchEnd && new Date(batchEnd).toDateString() !== batchStart.toDateString() && <p className="mt-1 text-[11px] text-slate-400">Class ends {formatDate(batchEnd, { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
                          <p className="mt-2 text-[11px] text-slate-400">Attendance closes {expiresAt.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </Card.Content>
        </Card>
      </div>

      <CustomModal
        isOpen={Boolean(viewingBatch)}
        onOpenChange={(isOpen) => { if (!isOpen) setViewingBatch(null) }}
        onClose={() => setViewingBatch(null)}
        triggerButton={null}
        ModalSize="xl"
        icon={UsersRound}
        ModalHeading={viewingBatch ? `Enrolled students — ${getBatchName(viewingBatch)}` : 'Enrolled students'}
        ModalDescription={viewingBatch ? `${getCourseName(viewingBatch)} · ${viewingStudents.length} ${viewingStudents.length === 1 ? 'student' : 'students'}` : ''}
        closeText="Close"
        ModalBody={
          <div className="sm:col-span-2">
            {viewingStudents.length === 0 ? (
              <div className="grid min-h-32 place-items-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No students are enrolled in this batch yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {viewingStudents.map((student) => (
                  <div key={student._id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                        {(student.name || student.email || '?').slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{student.name || 'Unnamed student'}</p>
                        <p className="truncate text-xs text-slate-500">{student.email || 'No email'}</p>
                      </div>
                    </div>
                    {student.batch && <Chip size="sm" variant="soft">{student.batch}</Chip>}
                  </div>
                ))}
              </div>
            )}
          </div>
        }
      />
    </div>
  )
}

export default Batches
