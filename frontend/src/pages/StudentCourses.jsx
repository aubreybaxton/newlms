import { useEffect, useState } from 'react'
import { BookOpenCheck } from 'lucide-react'
import { Card, Chip, Spinner } from '@heroui/react'
import { useStudentStore } from '../store/useStudentStore'

function StudentCourses() {
  const courses = useStudentStore((state) => state.courses)
  const fetchCourses = useStudentStore((state) => state.fetchCourses)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchCourses()
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchCourses])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">YOUR LEARNING</p><h1 className="text-3xl font-bold tracking-tight text-slate-900">Courses</h1><p className="mt-2 text-sm text-slate-600">Courses assigned to your student account.</p></div>
        {!isLoading && <Chip variant="soft">{courses.length} {courses.length === 1 ? 'course' : 'courses'}</Chip>}
      </div>
      {error && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}
      {isLoading ? (
        <div className="grid min-h-40 place-items-center gap-3 text-sm text-slate-500" role="status"><Spinner color="accent" />Loading your courses…</div>
      ) : courses.length === 0 ? (
        <Card className="border border-slate-200 shadow-sm"><Card.Content className="grid min-h-40 place-items-center text-center text-sm text-slate-500">You are not enrolled in any courses yet.</Card.Content></Card>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <Card className="border border-slate-200 shadow-sm" key={course}>
              <Card.Content className="flex items-start gap-4 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><BookOpenCheck size={20} /></span>
                <div className="min-w-0"><h2 className="font-semibold text-slate-900">{course}</h2><Chip className="mt-2" size="sm" color="success" variant="soft">Enrolled</Chip></div>
              </Card.Content>
            </Card>
          ))}
        </section>
      )}
    </div>
  )
}

export default StudentCourses
