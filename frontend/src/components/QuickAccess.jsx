import { ArrowUpRight, BookOpenCheck, CalendarCheck2, UsersRound } from 'lucide-react'
import { Button, Card } from '@heroui/react'
import { useNavigate } from 'react-router-dom'

const shortcuts = [
  { to: '/admin/dashboard/attendance', label: 'Review attendance', icon: CalendarCheck2 },
  { to: '/admin/dashboard/courses', label: 'Explore courses', icon: BookOpenCheck },
  { to: '/admin/dashboard/users', label: 'Manage users', icon: UsersRound },
]

function QuickAccess() {
  const navigate = useNavigate()

  return (
    <Card className="border border-slate-200 shadow-sm">
      <Card.Content className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><ArrowUpRight size={18} /></span>
            <div><h2 className="font-semibold text-slate-900">Quick access</h2><p className="mt-1 text-xs text-slate-500">Jump straight back into your workspace.</p></div>
          </div>
          <span className="hidden text-[10px] font-semibold tracking-widest text-slate-400 sm:inline">YOUR SHORTCUTS</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {shortcuts.map(({ to, label, icon: Icon }) => (
            <Button className="justify-start" key={to} variant="secondary" onPress={() => navigate(to)}>
              <Icon size={17} /><span>{label}</span><ArrowUpRight className="ml-auto" size={15} />
            </Button>
          ))}
        </div>
      </Card.Content>
    </Card>
  )
}

export default QuickAccess
