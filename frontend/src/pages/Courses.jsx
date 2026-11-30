import { useEffect, useMemo, useState } from 'react'
import { BookOpenCheck, CalendarDays, Clock3, GraduationCap, ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button, Card, Chip, Input, Label, ListBox, Select, TextArea } from '@heroui/react'
import StatCard from '../components/StatCard'
import CustomModal from '../components/CustomModal'
import { useAdminStore } from '../store/useAdminStore'

const filters = ['All courses', 'Active', 'Upcoming']
const emptyForm = {
  courseName: '',
  duration: '',
  modules: '',
  startDate: '',
  teacherId: '',
  image: '',
}

function formatStartDate(value) {
  if (!value) return 'Date to be announced'
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function Courses() {
  const savedCourses = useAdminStore((state) => state.courses)
  const teachers = useAdminStore((state) => state.teachers)
  const fetchCoursesAndTeachers = useAdminStore((state) => state.fetchCoursesAndTeachers)
  const saveCourse = useAdminStore((state) => state.saveCourse)
  const deleteCourse = useAdminStore((state) => state.deleteCourse)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All courses')
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingCourseId, setDeletingCourseId] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingCourse, setEditingCourse] = useState(null)

  useEffect(() => {
    let active = true
    fetchCoursesAndTeachers()
      .catch((requestError) => {
        if (active) setLoadError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchCoursesAndTeachers])

  const allCourses = savedCourses
  const visibleCourses = useMemo(() => allCourses.filter((course) => {
    const matchesStatus = filter === 'All courses' || course.status.toLowerCase() === filter.toLowerCase()
    const modules = course.modules ?? course.technologies ?? []
    const term = search.trim().toLowerCase()
    const matchesSearch = !term || [course.courseName, course.teacher?.name, course.teacher?.email, ...modules]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(term))
    return matchesStatus && matchesSearch
  }), [allCourses, filter, search])

  const activeCount = allCourses.filter((course) => course.status === 'active').length
  const upcomingCount = allCourses.length - activeCount
  const stats = [
    { label: 'Total courses', value: allCourses.length, note: 'Across your catalog', icon: BookOpenCheck, tone: 'blue' },
    { label: 'Available now', value: activeCount, note: 'Ready to explore', icon: BookOpenCheck, tone: 'green' },
    { label: 'Coming soon', value: upcomingCount, note: 'Upcoming programs', icon: Clock3, tone: 'violet' },
  ]

  function openCreateForm() {
    setEditingCourse(null)
    setForm(emptyForm)
    setFormError('')
    setActionError('')
    setIsModalOpen(true)
  }

  function openEditForm(course) {
    setEditingCourse(course)
    setForm({
      courseName: course.courseName,
      duration: course.duration,
      modules: (course.modules ?? []).join('\n'),
      startDate: course.startDate ? new Date(course.startDate).toISOString().slice(0, 10) : '',
      teacherId: course.teacher?._id ?? '',
      image: course.image ?? '',
    })
    setFormError('')
    setActionError('')
    setIsModalOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const modules = [...new Set(form.modules
      .split(/[\n,]/)
      .map((module) => module.trim())
      .filter(Boolean))]

    if (modules.length === 0) {
      setFormError('Add at least one module covered by this course.')
      return
    }

    setIsSaving(true)
    try {
      await saveCourse(editingCourse?._id, {
        courseName: form.courseName.trim(),
        duration: form.duration.trim(),
        modules,
        startDate: form.startDate,
        teacherId: form.teacherId,
        image: form.image.trim(),
      })
      setFilter('All courses')
      setSearch('')
      setIsModalOpen(false)
      setEditingCourse(null)
      setForm(emptyForm)
    } catch (requestError) {
      setFormError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(course) {
    if (!window.confirm(`Delete "${course.courseName}"? This cannot be undone.`)) return

    setActionError('')
    setDeletingCourseId(course._id)
    try {
      await deleteCourse(course._id)
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setDeletingCourseId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">LEARNING LIBRARY</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Courses</h1>
          <p className="mt-2 text-sm text-slate-600">Explore programs or add a new course to your learning community.</p>
        </div>
        <Button type="button" onPress={openCreateForm} isDisabled={isLoading}>
          <Plus size={18} /><span>Add course</span>
        </Button>
      </div>

      {loadError && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">Couldn’t load courses and teachers: {loadError}</Chip>}
      {actionError && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">{actionError}</Chip>}

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Course statistics">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <StatCard key={label} label={label} value={isLoading ? '—' : value} note={note} icon={Icon} tone={tone} />
        ))}
      </section>

      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter courses">
              {filters.map((item) => (
                <Button
                  key={item}
                  type="button"
                  variant={filter === item ? 'secondary' : 'tertiary'}
                  aria-pressed={filter === item}
                  onPress={() => setFilter(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
            <Input className="w-full sm:max-w-xs" type="search" aria-label="Search courses" placeholder="Search courses or modules…" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>

          {visibleCourses.length === 0 ? <div className="grid min-h-40 place-items-center text-sm text-slate-500">No courses match your search.</div> : (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {visibleCourses.map((course, index) => {
                const modules = course.modules ?? course.technologies ?? []
                const colorClasses = [
                  'from-blue-100 to-indigo-200 text-blue-700',
                  'from-emerald-100 to-teal-200 text-emerald-700',
                  'from-violet-100 to-fuchsia-200 text-violet-700',
                  'from-amber-100 to-orange-200 text-amber-700',
                  'from-sky-100 to-cyan-200 text-sky-700',
                ]
                return (
                  <Card className="overflow-hidden border border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md" key={course._id ?? course.id}>
                    <div className={`relative flex min-h-40 items-start justify-between overflow-hidden bg-gradient-to-br p-4 ${colorClasses[index % colorClasses.length]}`}>
                      {course.image && <img className="absolute inset-0 size-full object-cover" src={course.image} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true }} />}
                      <span className="relative grid size-11 place-items-center rounded-xl bg-white/80 shadow-sm"><BookOpenCheck size={22} /></span>
                      <Chip className="relative capitalize" color={course.status === 'active' ? 'success' : 'default'} variant="soft">{course.status}</Chip>
                    </div>
                    <Card.Content className="grid gap-4 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-semibold leading-6 text-slate-900">{course.courseName}</h3>
                        {course._id && <div className="flex shrink-0 gap-1">
                          <Button size="sm" variant="tertiary" onPress={() => openEditForm(course)} aria-label={`Edit ${course.courseName}`}><Pencil size={14} /></Button>
                          <Button size="sm" variant="danger-soft" onPress={() => handleDelete(course)} isDisabled={deletingCourseId === course._id} aria-label={`Delete ${course.courseName}`}><Trash2 size={14} /></Button>
                        </div>}
                      </div>
                      <div className="grid gap-2 text-xs text-slate-600">
                        <p className="flex items-center gap-2"><Clock3 size={15} className="text-slate-400" />{course.duration}</p>
                        <p className="flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" />Starts {formatStartDate(course.startDate)}</p>
                        {course._id && <p className="flex items-center gap-2"><GraduationCap size={15} className="text-slate-400" />{course.teacher?.name ?? course.teacher?.email ?? 'Teacher not assigned'}</p>}
                      </div>
                      <div className="border-t border-slate-100 pt-3">
                        <p className="mb-2 text-xs font-medium text-slate-500">Modules covered</p>
                        <div className="flex flex-wrap gap-1.5">
                          {modules.slice(0, 4).map((module) => <Chip key={module} size="sm" variant="soft">{module}</Chip>)}
                          {modules.length > 4 && <Chip size="sm" variant="soft">+{modules.length - 4}</Chip>}
                        </div>
                      </div>
                    </Card.Content>
                  </Card>
                )
              })}
            </div>
          )}
        </Card.Content>
      </Card>
      <p className="text-xs text-slate-500">New courses are saved to the course database. The sample catalog is included for reference.</p>

      {/* Course Create / Edit Modal using CustomModal (xl size) */}
      <CustomModal
        isOpen={isModalOpen}
        onOpenChange={(isOpen) => { if (!isSaving) setIsModalOpen(isOpen) }}
        isDismissable={!isSaving}
        isSaving={isSaving}
        triggerButton={null}
        ModalSize="xl"
        icon={ImagePlus}
        ModalHeading={editingCourse ? 'Edit course' : 'Add a course'}
        ModalDescription={editingCourse ? 'Update the details for this course.' : 'Build a course listing for your learning catalog.'}
        onSubmit={handleSubmit}
        onClose={() => setIsModalOpen(false)}
        closeText="Cancel"
        ModalBody={
          <>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="course-name">Course</Label>
              <Input
                id="course-name"
                value={form.courseName}
                onChange={(event) => setForm({ ...form, courseName: event.target.value })}
                maxLength="120"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="course-duration">Duration</Label>
              <Input
                id="course-duration"
                placeholder="e.g. 6 months"
                value={form.duration}
                onChange={(event) => setForm({ ...form, duration: event.target.value })}
                maxLength="80"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="course-start-date">Start date</Label>
              <Input
                id="course-start-date"
                type="date"
                value={form.startDate}
                onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                required
              />
            </div>
            <Select
              className="sm:col-span-2"
              value={form.teacherId || null}
              onChange={(teacherId) => setForm((current) => ({ ...current, teacherId: teacherId ?? '' }))}
              isDisabled={isLoading}
            >
              <Label>Teacher</Label>
              <Select.Trigger>
                <Select.Value placeholder="Unassigned" />
                <Select.Indicator />
              </Select.Trigger>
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
                {teachers.length ? 'Select a teacher account for this course.' : 'No teacher accounts are available yet.'}
              </p>
            </Select>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="course-modules">Modules covered</Label>
              <TextArea
                id="course-modules"
                rows={4}
                placeholder="Add one module per line, or separate modules with commas"
                value={form.modules}
                onChange={(event) => setForm({ ...form, modules: event.target.value })}
                required
              />
              <span className="text-xs text-slate-500">Enter up to 40 modules.</span>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="course-image">Image URL</Label>
              <Input
                id="course-image"
                type="url"
                placeholder="https://example.com/course-image.jpg"
                value={form.image}
                onChange={(event) => setForm({ ...form, image: event.target.value })}
                maxLength="2048"
                required
              />
            </div>
            {formError && (
              <Chip className="whitespace-normal sm:col-span-2" color="danger" variant="soft" role="alert">
                {formError}
              </Chip>
            )}
          </>
        }
        ModalBodySubmit={
          <Button type="submit" isPending={isSaving}>
            {isSaving ? 'Saving…' : editingCourse ? 'Save changes' : 'Save course'}
          </Button>
        }
      />
    </div>
  )
}

export default Courses
