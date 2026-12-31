import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Building2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { errorMessage } from '../../api/axiosClient'

const features = [
  { icon: BookOpen, text: 'Live shelf availability across 4,890+ physical copies' },
  { icon: Clock, text: 'Clear 14-day loan tracking and due-date reminders' },
  { icon: ShieldCheck, text: 'Dedicated portals for librarians and enrolled students' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const profile = await login(form.username.trim(), form.password)
      if (profile.mustChangePassword) {
        navigate('/change-password', { replace: true })
      } else if (profile.role === 'LIBRARIAN') {
        navigate('/librarian/dashboard', { replace: true })
      } else {
        navigate('/student/dashboard', { replace: true })
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left branding panel */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#6D28D9] px-8 py-10 text-white sm:px-12 lg:px-14 lg:py-12">
        {/* Subtle decorative background accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(167,139,250,0.22),transparent_45%),radial-gradient(circle_at_85%_75%,rgba(196,181,253,0.16),transparent_45%)]"
        />

        {/* Brand badge */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight tracking-tight">ULMS</p>
            <p className="text-xs text-purple-100/85">University Library Management System</p>
          </div>
        </div>

        {/* Hero copy */}
        <div className="relative z-10 my-12 max-w-lg lg:my-0">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Your Campus Knowledge Hub, Simplified.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-purple-100/90 sm:text-base">
            Search physical holdings across academic departments, track 14-day borrowing periods,
            and manage university circulation from one unified portal.
          </p>

          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-purple-50">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Icon className="h-4 w-4 text-white" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Hours footer */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-purple-100/85">
          <Building2 className="h-4 w-4 shrink-0" />
          <span>Main Reading Room · Mon–Sat, 8:00 AM – 10:00 PM</span>
        </div>
      </section>

      {/* Right form panel */}
      <section className="flex flex-col items-center justify-center bg-[#F8F7FC] px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          {/* Heading above card */}
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6D45B8]">
              Librarian &amp; Student Portal
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#1F1B2D] sm:text-3xl">Welcome back</h2>
            <p className="mt-1 text-sm text-[#746E81]">
              Enter your university credentials to continue
            </p>
          </div>

          {/* White form card */}
          <div className="overflow-hidden rounded-2xl border border-[#E8DFF1] bg-white shadow-sm">
            <div className="p-6 sm:p-7">
              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-username"
                    className="mb-1.5 block text-sm font-medium text-[#1F1B2D]"
                  >
                    Username or University Email
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#746E81]" />
                    <input
                      id="login-username"
                      type="text"
                      required
                      autoFocus
                      autoComplete="username"
                      placeholder="e.g., e.harper@university.edu"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      className="w-full rounded-xl border border-[#E8DFF1] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1F1B2D] placeholder:text-[#A39CB0] focus:border-[#6D45B8] focus:outline-none focus:ring-2 focus:ring-[#6D45B8]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-sm font-medium text-[#1F1B2D]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#746E81]" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full rounded-xl border border-[#E8DFF1] bg-white py-2.5 pl-10 pr-10 text-sm text-[#1F1B2D] placeholder:text-[#A39CB0] focus:border-[#6D45B8] focus:outline-none focus:ring-2 focus:ring-[#6D45B8]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#746E81] hover:text-[#1F1B2D] focus:outline-none focus-visible:text-[#6D45B8]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6D45B8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5B36A1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D45B8]/40 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-5 text-xs leading-relaxed text-[#746E81]">
                Student accounts are provisioned by the University Library Desk. Contact a
                librarian if you need a temporary password reset.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
