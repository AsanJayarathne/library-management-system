import { useEffect, useState } from 'react';
import { History, Search } from 'lucide-react';
import { errorMessage } from '../../api/axiosClient';
import { getStudentBorrowingHistory } from '../../api/borrowingApi';
import StatusBadge from '../../components/StatusBadge';

export default function MyBorrowingHistory({ studentId: propStudentId }) {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const studentId = propStudentId || savedUser.studentId || 1;

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const res = await getStudentBorrowingHistory(studentId);
        setHistory(res.data);
        setError('');
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [studentId]);

  const filtered = history.filter((b) => {
    const matchesStatus = !statusFilter || b.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.bookTitle?.toLowerCase().includes(q) ||
      b.accessionNumber?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-[#DC5252]/30 bg-[#FDECEC] px-4 py-3 text-sm text-[#8C2626]">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-[#6D45B8]" />
            <div>
              <h3 className="text-base font-semibold text-[#1F1B2D]">
                My Borrowing History
              </h3>
              <p className="text-xs text-[#746E81]">
                Complete record of your past and current library loans.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#746E81]" />
              <input
                type="text"
                placeholder="Search book or accession..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-xl border border-[#E8DFF1] pl-9 pr-3 py-2 text-sm text-[#1F1B2D] focus:border-[#6D45B8] focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#E8DFF1] bg-white px-3 py-2 text-sm text-[#1F1B2D] focus:border-[#6D45B8] focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="BORROWED">BORROWED</option>
              <option value="OVERDUE">OVERDUE</option>
              <option value="RETURNED">RETURNED</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-[#746E81]">
            Loading borrowing history...
          </p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#746E81]">
            No borrowing history found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8DFF1] text-xs font-semibold uppercase text-[#746E81]">
                  <th className="py-3 pr-4">Accession No.</th>
                  <th className="py-3 pr-4">Book Title</th>
                  <th className="py-3 pr-4">Borrowed Date</th>
                  <th className="py-3 pr-4">Due Date</th>
                  <th className="py-3 pr-4">Returned Date</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFF1]">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F8F7FC]/60">
                    <td className="py-3 pr-4 font-mono text-xs text-[#1F1B2D]">
                      {b.accessionNumber}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#1F1B2D]">
                      {b.bookTitle}
                    </td>
                    <td className="py-3 pr-4 text-[#4B4558]">{b.borrowedDate}</td>
                    <td className="py-3 pr-4 text-[#4B4558]">{b.dueDate}</td>
                    <td className="py-3 pr-4 text-[#746E81]">
                      {b.returnedDate || '—'}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
