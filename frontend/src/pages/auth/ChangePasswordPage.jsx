import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { changePasswordApi } from '../../api/authApi'
import { errorMessage } from '../../api/axiosClient'
import { useAuth } from '../../context/AuthContext'

export default function ChangePasswordPage() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [message, setMessage] = useState({ type: '', text: '' })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    if (form.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters long.' })
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' })
      return
    }

    setSubmitting(true)
    try {
      const wasForced = user?.mustChangePassword
      const res = await changePasswordApi({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })
      updateUser(res.data)
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setMessage({ type: 'success', text: 'Password updated successfully.' })
      if (wasForced) {
        const dest = res.data.role === 'LIBRARIAN' ? '/librarian/dashboard' : '/student/dashboard'
        navigate(dest, { replace: true })
      }
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err) })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-[#E8DFF1] bg-white p-6 shadow-xs">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE5FA] text-[#6D45B8]">
          <KeyRound className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[#1F1B2D]">Change Password</h3>
          <p className="text-sm text-[#746E81]">
            {user?.mustChangePassword
              ? 'Please set a new password before continuing.'
              : 'Update your account password.'}
          </p>
        </div>
      </div>

      {message.text && (
        <div
          className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-[#1F1B2D]">Current Password</label>
          <input
            type="password"
            required
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            className="w-full rounded-xl border border-[#E8DFF1] px-3.5 py-2.5 text-sm focus:border-[#6D45B8] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1F1B2D]">New Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            className="w-full rounded-xl border border-[#E8DFF1] px-3.5 py-2.5 text-sm focus:border-[#6D45B8] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1F1B2D]">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className="w-full rounded-xl border border-[#E8DFF1] px-3.5 py-2.5 text-sm focus:border-[#6D45B8] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-[#6D45B8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5B36A1] disabled:opacity-60"
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  )
}
