import { BookOpenCheck, CalendarCheck2, Layers, LayoutDashboard, PanelLeftClose, PanelLeftOpen, UsersRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useUiStore } from '../store/useUiStore'

const baseLinks = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/dashboard/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/admin/dashboard/courses', label: 'Courses', icon: BookOpenCheck },
  { to: '/admin/dashboard/users', label: 'Users', icon: UsersRound },
]

const studentLinks = [
  { to: '/student/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/student/dashboard/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/student/dashboard/courses', label: 'Courses', icon: BookOpenCheck },
]

const teacherLinks = [
  { to: '/teacher/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/teacher/dashboard/courses', label: 'Courses', icon: BookOpenCheck },
]

function Sidebar({ user }) {
  const isCollapsed = useUiStore((state) => state.isSidebarCollapsed)
  const toggleSidebar = useUiStore((state) => state.toggleSidebar)

  const home = user?.role === 'student'
    ? '/student/dashboard'
    : user?.role === 'teacher'
      ? '/teacher/dashboard'
      : '/admin/dashboard'

  const links = user?.role === 'student'
    ? studentLinks
    : user?.role === 'teacher'
      ? teacherLinks
      : user?.role === 'superadmin'
        ? [...baseLinks, { to: '/admin/dashboard/batches', label: 'Batches', icon: Layers }]
        : baseLinks

  return (
    <aside
      className={`flex w-full shrink-0 flex-col gap-5 border-b border-slate-200 bg-white p-4 transition-all duration-300 md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r ${
        isCollapsed ? 'md:w-20 md:p-3' : 'md:w-64 md:p-5'
      }`}
    >
      {/* Top Header / Brand and Toggle */}
      <div className={`flex items-center ${isCollapsed ? 'md:flex-col md:gap-3' : 'justify-between'}`}>
        <NavLink
          className={`flex items-center gap-3 text-lg font-bold tracking-tight text-slate-900 ${
            isCollapsed ? 'px-0' : 'px-1'
          }`}
          to={home}
          aria-label="NewLMS home"
          title="NewLMS home"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-600/20">
            <BookOpenCheck size={22} />
          </span>
          {!isCollapsed && <span className="truncate">NewLMS</span>}
        </NavLink>

        <button
          type="button"
          onClick={toggleSidebar}
          className="hidden size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors md:grid"
          aria-label={isCollapsed ? 'Show full sidebar' : 'Show icon only'}
          title={isCollapsed ? 'Show full sidebar' : 'Show icon only'}
        >
          {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <div className="md:mt-4">
        {!isCollapsed ? (
          <p className="mb-2 px-2 text-[10px] font-semibold tracking-[0.16em] text-slate-400">WORKSPACE</p>
        ) : (
          <div className="hidden border-t border-slate-100 my-2 md:block" />
        )}
        <nav className="flex gap-2 overflow-x-auto md:grid md:gap-1.5" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={label}
              aria-label={label}
              className={({ isActive }) =>
                `flex min-h-10 shrink-0 items-center rounded-xl text-xs font-medium transition-colors md:w-full ${
                  isCollapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3'
                } ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon size={isCollapsed ? 20 : 18} strokeWidth={1.8} className="shrink-0" />
              {!isCollapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* <div className="mt-auto hidden items-center gap-3 border-t border-slate-200 pt-4 md:flex">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700" aria-hidden="true">{user?.name?.slice(0, 1)?.toUpperCase() ?? 'A'}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-slate-800">{user?.name ?? 'Account'}</p>
          <Chip className="mt-1" size="sm" variant="soft">{roleLabels[user?.role] ?? 'Member'}</Chip>
        </div>
      </div> */}
    </aside>
  )
}

export default Sidebar
