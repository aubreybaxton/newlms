import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

function StudentDashboard({ user }) {
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar user={user} />
      <div className="min-w-0 flex-1">
        <Navbar user={user} />
        <main className="mx-auto w-full max-w-[1680px] p-4 sm:p-6 lg:p-8">
          <Outlet context={{ user }} />
        </main>
      </div>
    </div>
  )
}

export default StudentDashboard
