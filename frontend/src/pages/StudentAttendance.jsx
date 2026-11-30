import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarCheck2, Camera, Clock3 } from 'lucide-react'
import { Button, Card, Chip, Spinner, Table } from '@heroui/react'
import { useStudentStore } from '../store/useStudentStore'
import AttendanceQrScanner from '../components/AttendanceQrScanner'

function StudentAttendance() {
  const sessions = useStudentStore((state) => state.sessions)
  const attendance = useStudentStore((state) => state.attendance)
  const fetchAttendanceData = useStudentStore((state) => state.fetchAttendanceData)
  const scanAttendance = useStudentStore((state) => state.scanAttendance)
  const [isLoading, setIsLoading] = useState(true)
  const [isScannerActive, setIsScannerActive] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const scanInProgress = useRef(false)

  useEffect(() => {
    let active = true
    fetchAttendanceData()
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchAttendanceData])

  const handleScanError = useCallback((scannerError) => {
    setError(`Could not access the camera: ${scannerError}`)
    setIsScannerActive(false)
  }, [])

  const handleScan = useCallback(async (token) => {
    if (scanInProgress.current) return
    scanInProgress.current = true
    setIsSubmitting(true)
    setError('')
    setMessage('')

    try {
      await scanAttendance(token)
      setMessage('Your attendance has been marked.')
      setIsScannerActive(false)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
      scanInProgress.current = false
    }
  }, [scanAttendance])

  function startScanner() {
    setError('')
    setMessage('')
    setIsScannerActive(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">CLASS CHECK-IN</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Attendance</h1>
        <p className="mt-2 text-sm text-slate-600">Scan the QR code shown by your teacher while attendance is enabled.</p>
      </div>

      {error && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}
      {message && <Chip className="whitespace-normal" color="success" variant="soft" role="status">{message}</Chip>}

      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="grid gap-5 p-5 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><Camera size={19} /></span>
            <div>
              <h2 className="font-semibold text-slate-900">Scan class QR code</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Attendance is available only for your assigned course and batch, from the scheduled start until one hour afterward.</p>
            </div>
          </div>
          <Button type="button" onPress={isScannerActive ? () => setIsScannerActive(false) : startScanner} isDisabled={isLoading || isSubmitting}>
            <Camera size={17} />{isScannerActive ? 'Stop camera' : 'Open camera'}
          </Button>
          {isScannerActive && <div className="grid gap-3 md:col-span-2"><AttendanceQrScanner isActive={isScannerActive} onScan={handleScan} onError={handleScanError} />{isSubmitting && <div className="flex items-center justify-center gap-2 text-sm text-slate-500" role="status"><Spinner size="sm" />Marking attendance…</div>}</div>}
        </Card.Content>
      </Card>

      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><CalendarCheck2 size={18} /></span><div><h2 className="font-semibold text-slate-900">Open class sessions</h2><p className="mt-1 text-xs text-slate-500">Only sessions enabled by your teacher are listed.</p></div></div>
            <Chip variant="soft">{sessions.length} open</Chip>
          </div>
          {isLoading ? (
            <div className="grid min-h-24 place-items-center gap-2 text-sm text-slate-500" role="status"><Spinner color="accent" />Checking for open sessions…</div>
          ) : sessions.length === 0 ? (
            <div className="grid min-h-24 place-items-center text-center text-sm text-slate-500">There are no open attendance sessions for your batch right now.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sessions.map((session) => (
                <article className="flex flex-wrap items-center justify-between gap-3 py-3" key={session._id}>
                  <div><strong className="block text-sm text-slate-900">{session.course}</strong><span className="mt-1 block text-xs text-slate-500">{session.batch} · Scheduled {new Date(session.scheduledAt).toLocaleString()}</span></div>
                  {session.alreadyMarked ? <Chip color="success" variant="soft">Marked</Chip> : <Chip color="accent" variant="soft"><Clock3 size={14} />Open until {new Date(session.attendanceWindowEndsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Chip>}
                </article>
              ))}
            </div>
          )}
        </Card.Content>
      </Card>

      <Card className="border border-slate-200 shadow-sm">
        <Card.Content className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold text-slate-900">Attendance history</h2><Chip variant="soft">{attendance.length} records</Chip></div>
          {isLoading ? (
            <div className="grid min-h-24 place-items-center gap-2 text-sm text-slate-500" role="status"><Spinner color="accent" />Loading history…</div>
          ) : attendance.length === 0 ? (
            <div className="grid min-h-24 place-items-center text-center text-sm text-slate-500">No attendance records have been recorded yet.</div>
          ) : (
            <Table>
              <Table.ScrollContainer className="w-full overflow-x-auto">
                <Table.Content aria-label="Attendance history" className="min-w-[560px]">
                  <Table.Header><Table.Column isRowHeader>Date</Table.Column><Table.Column>Course</Table.Column><Table.Column>Batch</Table.Column><Table.Column>Status</Table.Column></Table.Header>
                  <Table.Body>
                    {attendance.map((record) => (
                      <Table.Row key={record._id} id={record._id}>
                        <Table.Cell>{new Date(record.markedAt).toLocaleString()}</Table.Cell>
                        <Table.Cell>{record.course || '—'}</Table.Cell>
                        <Table.Cell>{record.batch}</Table.Cell>
                        <Table.Cell><Chip color={record.status === 'Present' ? 'success' : 'danger'} variant="soft">{record.status}</Chip></Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>
          )}
        </Card.Content>
      </Card>
    </div>
  )
}

export default StudentAttendance
