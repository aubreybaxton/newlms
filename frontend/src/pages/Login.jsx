import { useState } from 'react'
import {
  ArrowRight,
  BookOpenCheck,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Sparkles,
} from 'lucide-react'
import { Button, Card, Chip, Input, Label } from '@heroui/react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

function Login() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const user = await login(identifier, password)
      const home = user.role === 'student'
        ? '/student/dashboard'
        : user.role === 'teacher'
          ? '/teacher/dashboard'
          : '/admin/dashboard'
      navigate(home)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-10 text-white lg:flex xl:p-16" aria-label="NewLMS introduction">
        <div className="pointer-events-none absolute -right-36 top-16 size-[28rem] rounded-full border border-white/10 bg-white/5 blur-3xl" />
        <div className="relative z-10 flex items-center gap-3 text-lg font-bold tracking-tight">
          <span className="grid size-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20"><BookOpenCheck size={23} /></span>
          <span>NewLMS</span>
        </div>
        <div className="relative z-10 max-w-xl py-16">
          <div className="mb-5 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-blue-200"><Sparkles size={14} /> YOUR LEARNING SPACE</div>
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight xl:text-6xl">Learning that moves <span className="text-blue-300">you forward.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">Bring your courses, campus, and community together in one thoughtfully connected space.</p>
          <div className="mt-10 grid gap-4">
            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-blue-200"><GraduationCap size={19} /></span>
              <div><strong className="block text-sm">Built for learning</strong><span className="mt-1 block text-xs text-slate-300">Everything you need, all in one place.</span></div>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-blue-200"><BookOpenCheck size={18} /></span>
              <div><strong className="block text-sm">Ready when you are</strong><span className="mt-1 block text-xs text-slate-300">Pick up right where your learning takes you.</span></div>
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-300"><span className="size-2 rounded-full bg-blue-300" />A brighter way to learn, teach, and grow.</div>
      </section>

      <section className="grid min-h-screen place-items-center p-5 sm:p-8">
        <Card className="w-full max-w-md border border-slate-200 shadow-xl shadow-slate-900/5">
          <Card.Content className="p-6 sm:p-10">
            <form className="flex w-full flex-col" onSubmit={handleSubmit}>
              <div className="mb-8">
                <span className="mb-6 grid size-12 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20"><BookOpenCheck size={21} /></span>
                <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">WELCOME BACK</p>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sign in to NewLMS</h2>
                <p className="mt-2 text-sm text-slate-500">Your learning space is just a sign-in away.</p>
              </div>

              <div className="mb-2 grid gap-2">
                <Label className="text-sm font-medium text-slate-700" htmlFor="identifier">User</Label>
                <Input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Email or account ID"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  required
                />
              </div>

              <div className="mb-2 mt-4 grid gap-2">
                <Label className="text-sm font-medium text-slate-700" htmlFor="password">Password</Label>
                <div className="relative">
                <Input
                  id="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full pr-12"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <Button
                  className="absolute right-1 top-1/2 -translate-y-1/2"
                  isIconOnly
                  size="sm"
                  variant="tertiary"
                  aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                  aria-pressed={isPasswordVisible}
                  onPress={() => setIsPasswordVisible((visible) => !visible)}
                >
                  {isPasswordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                </Button>
                </div>
              </div>

              {error && <Chip className="mt-3 whitespace-normal" color="danger" variant="soft" role="alert">{error}</Chip>}

              <Button className="mt-6" type="submit" variant="primary" isPending={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign in'} {!isSubmitting && <ArrowRight size={18} />}
              </Button>
              <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500"><LockKeyhole size={14} />Your account is protected with secure sign-in.</p>
            </form>
          </Card.Content>
        </Card>
      </section>
    </main>
  )
}

export default Login
