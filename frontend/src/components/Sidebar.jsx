import { BookOpenCheck, CalendarCheck2, Layers, LayoutDashboard, UsersRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const baseLinks = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/dashboard/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/admin/dashboard/courses', label: 'Courses', icon: BookOpenCheck },
  { to: '/admin/dashboard/students', label: 'Students', icon: UsersRound },
]

function Sidebar({ user }) {
  const links = user?.role === 'superadmin'
    ? [...baseLinks, { to: '/admin/dashboard/batches', label: 'Batches', icon: Layers }]
    : baseLinks

  return (
    <aside className="sidebar">
      <NavLink className="brand-lockup" to="/admin/dashboard" aria-label="NewLMS home">
        <span className="brand-mark"><BookOpenCheck size={22} /></span>
        <span>NewLMS</span>
      </NavLink>

      <p className="nav-caption">WORKSPACE</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            <Icon size={19} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-icon"><UsersRound size={18} /></span>
        <div><p>Learning, together</p><span>NewLMS workspace</span></div>
      </div>
    </aside>
  )
}

export default Sidebar
