import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, BookMarked, History, Library } from 'lucide-react'
import { getStudentDashboard } from '../../api/dashboardApi'
import { errorMessage } from '../../api/axiosClient'
import { useAuth } from '../../context/AuthContext'
import StatusBadge from '../../components/StatusBadge'

function StatCard({ label, value, icon: Icon, accent = 'bg-[#EDE5FA] text-[#6D45B8]', to }) {
  const inner = (
    <div className="flex items-center justify-between rounded-2xl border border-[#E8DFF1] bg-white p-5 transition hover:border-[#6D45B8]/40">
      <div>
        <p className="text-sm text-[#746E81]">{label}</p>
        <p className="mt-1 text-2xl font-bold text-[#1F1B2D]">{value}</p>
      </div>
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  )
  return to ? <Link to={to}>{inner}</Link> : inner
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStudentDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-sm text-[#746E81]">Loading your dashboard...</p>
  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <h3 className="text-lg font-semibold text-[#1F1B2D]">
          Welcome back, {user?.fullName || user?.username}!
        </h3>
        <p className="mt-1 text-sm text-[#746E81]">
          {user?.studentId ? `${user.studentId} · ` : ''}
          {user?.department || 'Browse the library catalogue and track your due dates.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Currently Borrowed"
          value={`${data.currentlyBorrowed} / ${data.maxAllowed}`}
          icon={BookMarked}
          to="/student/borrowed"
        />
        <StatCard
          label="Overdue Books"
          value={data.overdueCount}
          icon={AlertTriangle}
          accent="bg-red-100 text-red-700"
          to="/student/borrowed"
        />
        <StatCard
          label="Total Borrowings"
          value={data.totalHistoryCount}
          icon={History}
          to="/student/history"
        />
      </div>

      <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-base font-semibold text-[#1F1B2D]">Currently Borrowed Books</h4>
          <Link to="/student/catalogue" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D45B8] hover:underline">
            <Library className="h-3.5 w-3.5" />
            Browse catalogue
          </Link>
        </div>

        {data.activeBorrowings.length === 0 ? (
          <p className="text-sm text-[#746E81]">You have no currently borrowed books.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E8DFF1] text-xs text-[#746E81]">
                <tr>
                  <th className="py-2 pr-3">Book</th>
                  <th className="py-2 pr-3">Accession No.</th>
                  <th className="py-2 pr-3">Borrowed</th>
                  <th className="py-2 pr-3">Due Date</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFF1]">
                {data.activeBorrowings.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-3 font-medium text-[#1F1B2D]">{item.bookTitle}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[#746E81]">{item.accessionNumber}</td>
                    <td className="py-2.5 pr-3 text-[#4B4558]">{item.borrowedDate}</td>
                    <td className={`py-2.5 pr-3 ${item.status === 'OVERDUE' ? 'font-semibold text-red-600' : 'text-[#4B4558]'}`}>
                      {item.dueDate}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
