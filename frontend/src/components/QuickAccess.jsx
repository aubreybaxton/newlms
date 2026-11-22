import { ArrowUpRight, BookOpenCheck, CalendarCheck2, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'

const shortcuts = [
  { to: '/admin/dashboard/attendance', label: 'Review attendance', icon: CalendarCheck2 },
  { to: '/admin/dashboard/courses', label: 'Explore courses', icon: BookOpenCheck },
  { to: '/admin/dashboard/students', label: 'Manage students', icon: UsersRound },
]

function QuickAccess() {
  return (
    <section className="content-card quick-access">
      <div className="section-heading">
        <div><span className="section-icon"><ArrowUpRight size={18} /></span><h2>Quick access</h2></div>
        <span className="subtle-text">Go straight to a workspace</span>
      </div>
      <div className="shortcut-grid">
        {shortcuts.map(({ to, label, icon: Icon }) => (
          <Link className="shortcut-link" key={to} to={to}>
            <span className="shortcut-icon"><Icon size={19} /></span>
            <span>{label}</span>
            <ArrowUpRight className="shortcut-arrow" size={17} />
          </Link>
        ))}
      </div>
    </section>
  )
}

export default QuickAccess
