import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowLeftRight, BookOpen, Copy, Tags, Users } from 'lucide-react'
import { getLibrarianDashboard } from '../../api/dashboardApi'
import { errorMessage } from '../../api/axiosClient'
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

export default function LibrarianDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLibrarianDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <p className="text-sm text-[#746E81]">Loading dashboard overview...</p>
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Book Titles" value={data.totalBooks} icon={BookOpen} to="/librarian/books" />
        <StatCard
          label="Copies Available / Total"
          value={`${data.availableCopies} / ${data.totalCopies}`}
          icon={Copy}
          to="/librarian/copies"
        />
        <StatCard label="Categories" value={data.totalCategories} icon={Tags} to="/librarian/categories" />
        <StatCard label="Registered Students" value={data.totalStudents} icon={Users} to="/librarian/students" />
        <StatCard
          label="Active Borrowings"
          value={data.activeBorrowings}
          icon={ArrowLeftRight}
          accent="bg-amber-100 text-amber-700"
          to="/librarian/borrowings"
        />
        <StatCard
          label="Overdue Books"
          value={data.overdueBorrowings}
          icon={AlertTriangle}
          accent="bg-red-100 text-red-700"
          to="/librarian/borrowings"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#1F1B2D]">Overdue Borrowings</h3>
            <Link to="/librarian/borrowings" className="text-xs font-medium text-[#6D45B8] hover:underline">
              Manage all
            </Link>
          </div>
          {data.overdueRecords.length === 0 ? (
            <p className="text-sm text-[#746E81]">No overdue books right now.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E8DFF1] text-xs text-[#746E81]">
                  <tr>
                    <th className="py-2 pr-3">Book</th>
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFF1]">
                  {data.overdueRecords.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#1F1B2D]">{item.bookTitle}</td>
                      <td className="py-2.5 pr-3 text-[#746E81]">{item.studentName}</td>
                      <td className="py-2.5 font-medium text-red-600">{item.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#1F1B2D]">Recent Borrowings</h3>
            <Link to="/librarian/borrowings" className="text-xs font-medium text-[#6D45B8] hover:underline">
              View history
            </Link>
          </div>
          {data.recentBorrowings.length === 0 ? (
            <p className="text-sm text-[#746E81]">No borrowing records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E8DFF1] text-xs text-[#746E81]">
                  <tr>
                    <th className="py-2 pr-3">Book</th>
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFF1]">
                  {data.recentBorrowings.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#1F1B2D]">{item.bookTitle}</td>
                      <td className="py-2.5 pr-3 text-[#746E81]">{item.studentName}</td>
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
    </div>
  )
}
