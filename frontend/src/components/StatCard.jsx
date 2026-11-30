import { Card } from '@heroui/react'

const toneStyles = {
  blue: 'bg-blue-50 text-blue-700',
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  violet: 'bg-violet-50 text-violet-700',
}

function StatCard({ label, value, note, icon: Icon, tone = 'blue' }) {
  return (
    <Card className="h-full border border-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Card.Content className="flex h-full flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className={`grid size-10 place-items-center rounded-xl ${toneStyles[tone] ?? toneStyles.blue}`}><Icon size={19} /></span>
          <span className="size-2 rounded-full bg-slate-300" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{note}</p>
        </div>
      </Card.Content>
    </Card>
  )
}

export default StatCard
