import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Chip, Spinner } from '@heroui/react'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { useTeacherStore } from '../store/useTeacherStore'

function TeacherDashboard({ user }) {
  const isLoading = useTeacherStore((state) => state.isLoading)
  const error = useTeacherStore((state) => state.error)
  const fetchBatches = useTeacherStore((state) => state.fetchBatches)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    fetchBatches()
  }, [fetchBatches])

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar user={user} />
      <div className="min-w-0 flex-1">
        <Navbar user={user} />
        <main className="mx-auto w-full max-w-[1680px] space-y-6 p-4 sm:p-6 lg:p-8">
          {error && <Chip className="whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}
          {isLoading ? (
            <div className="grid min-h-64 place-items-center gap-3 text-sm text-slate-500" role="status"><Spinner color="accent" />Loading your assigned courses…</div>
          ) : (
            <Outlet context={{ user, now }} />
          )}
        </main>
      </div>
    </div>
  )
}

export default TeacherDashboard
