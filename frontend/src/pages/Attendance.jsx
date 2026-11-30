import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, CircleCheck, Download, Percent, UsersRound, XCircle } from 'lucide-react'
import { Button, Card, Chip, Input, Spinner, Table } from '@heroui/react'
import StatCard from '../components/StatCard'
import { useAdminStore } from '../store/useAdminStore'
import { downloadCsv } from '../utility/csv'
import { getStudentCourses } from '../utility/studentCourses'

function isToday(value, today) {
  const date = new Date(value)
  return date.getFullYear() === today.getFullYear()
    && date.getMonth() === today.getMonth()
    && date.getDate() === today.getDate()
}

function getStudentInitials(name) {
  return name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?'
}

function Attendance() {
  const students = useAdminStore((state) => state.students)
  const records = useAdminStore((state) => state.attendanceRecords)
  const fetchAttendanceReport = useAdminStore((state) => state.fetchAttendanceReport)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [today] = useState(() => new Date())
  const currentDate = today.toLocaleDateString(undefined, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  useEffect(() => {
    fetchAttendanceReport()
      .catch((requestError) => setError(requestError.message))
      .finally(() => setIsLoading(false))
  }, [fetchAttendanceReport])

  const latestToday = useMemo(() => {
    const latest = new Map()
    records.filter((record) => isToday(record.markedAt, today)).forEach((record) => {
      if (!latest.has(record.student)) latest.set(record.student, record)
    })
    return latest
  }, [records, today])

  const presentCount = [...latestToday.values()].filter((item) => item.status === 'Present').length
  const absentCount = [...latestToday.values()].filter((item) => item.status === 'Absent').length
  const attendanceRate = students.length ? Math.round((presentCount / students.length) * 100) : null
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

  const stats = [
    { label: 'Total students', value: isLoading ? '—' : students.length, note: 'Enrolled learners', icon: UsersRound, tone: 'blue' },
    { label: 'Present today', value: isLoading ? '—' : presentCount, note: 'Checked in so far', icon: CircleCheck, tone: 'green' },
    { label: 'Absent today', value: isLoading ? '—' : absentCount, note: 'Attendance follow-up', icon: XCircle, tone: 'amber' },
    { label: 'Attendance rate', value: isLoading || attendanceRate === null ? '—' : `${attendanceRate}%`, note: 'Present out of all students', icon: Percent, tone: 'violet' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">TRACKING</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Attendance</h1>
          <p className="mt-2 text-sm text-slate-600">Track today’s check-ins and follow up with students at a glance.</p>
        </div>
        <Chip className="w-fit" variant="soft"><CalendarDays size={15} />{currentDate}</Chip>
      </div>

      {error && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}

      <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Attendance statistics">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <StatCard key={label} label={label} value={value} note={note} icon={Icon} tone={tone} />
        ))}
      </section>

      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><CalendarDays size={19} /></span>
              <div>
                <h2 className="font-semibold text-slate-900">Student attendance</h2>
                <p className="mt-1 text-xs text-slate-500">{isLoading ? 'Loading today’s records…' : `${latestToday.size} of ${students.length} students marked today`}</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input className="w-full sm:min-w-64" type="search" aria-label="Search attendance" placeholder="Search students…" value={search} onChange={(event) => setSearch(event.target.value)} />
              <Button variant="secondary" onPress={exportAttendance} isDisabled={!students.length}>
                <Download size={16} /><span>Export CSV</span>
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid min-h-56 place-items-center gap-2 text-sm text-slate-500" role="status"><Spinner color="accent" /><strong className="font-medium text-slate-700">Loading attendance</strong><span>Gathering today’s student records…</span></div>
          ) : visibleStudents.length === 0 ? (
            <div className="grid min-h-56 place-items-center content-center gap-2 text-center">
              <span className="mb-2 grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-700"><CalendarDays size={22} /></span>
              <strong className="text-sm font-semibold text-slate-800">{students.length === 0 ? 'No students yet' : 'No matching students'}</strong>
              <span className="text-xs text-slate-500">{students.length === 0 ? 'Students will appear here once they are added.' : 'Try a different name, course, email, or batch.'}</span>
            </div>
          ) : (
            <>
              <Table>
                <Table.ScrollContainer className="w-full overflow-x-auto">
                  <Table.Content aria-label="Student attendance" className="min-w-[760px]">
                    <Table.Header>
                      <Table.Column isRowHeader>Student</Table.Column>
                      <Table.Column>Courses</Table.Column>
                      <Table.Column>Batch</Table.Column>
                      <Table.Column>Status today</Table.Column>
                      <Table.Column>Last marked</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {visibleStudents.map((student) => {
                        const record = latestToday.get(student.name)
                        const statusTone = record?.status === 'Present' ? 'present' : record?.status === 'Absent' ? 'absent' : 'unmarked'
                        return (
                          <Table.Row key={student._id} id={student._id}>
                            <Table.Cell>
                              <div className="flex min-w-48 items-center gap-3">
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">{getStudentInitials(student.name)}</span>
                                <div><strong className="block text-sm font-medium text-slate-800">{student.name}</strong><span className="text-xs text-slate-500">{student.email}</span></div>
                              </div>
                            </Table.Cell>
                            <Table.Cell>{getStudentCourses(student.cours).join(', ') || '—'}</Table.Cell>
                            <Table.Cell>{student.batch || '—'}</Table.Cell>
                            <Table.Cell>
                              <Chip color={statusTone === 'present' ? 'success' : statusTone === 'absent' ? 'danger' : 'default'} variant="soft">{record?.status ?? 'Not marked'}</Chip>
                            </Table.Cell>
                            <Table.Cell>{record ? new Date(record.markedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</Table.Cell>
                          </Table.Row>
                        )
                      })}
                    </Table.Body>
                  </Table.Content>
                </Table.ScrollContainer>
              </Table>
              <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                Showing <strong className="font-semibold text-slate-700">{visibleStudents.length}</strong> of <strong className="font-semibold text-slate-700">{students.length}</strong> students
              </div>
            </>
          )}
        </Card.Content>
      </Card>
    </div>
  )
}

export default Attendance
