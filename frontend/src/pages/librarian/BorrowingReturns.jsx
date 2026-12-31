import { useEffect, useState } from 'react';
import { BookPlus, RotateCcw, Search } from 'lucide-react';
import axiosClient, { errorMessage } from '../../api/axiosClient';
import { getCopies } from '../../api/bookCopyApi';
import {
  getAllBorrowings,
  issueBook,
  returnBook,
} from '../../api/borrowingApi';
import StatusBadge from '../../components/StatusBadge';

// Calculate default 14-day due date in YYYY-MM-DD format
const getDefaultDueDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
};

export default function BorrowingReturns() {
  const [borrowings, setBorrowings] = useState([]);
  const [students, setStudents] = useState([]);
  const [availableCopies, setAvailableCopies] = useState([]);

  const [studentId, setStudentId] = useState('');
  const [bookCopyId, setBookCopyId] = useState('');
  const [dueDate, setDueDate] = useState(getDefaultDueDate());

  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load borrowing records, students, and available copies
  const loadData = async (status = statusFilter) => {
    try {
      setLoading(true);
      const [borrowRes, studentRes, copyRes] = await Promise.all([
        getAllBorrowings(status || undefined),
        axiosClient.get('/students'),
        getCopies({ status: 'AVAILABLE' }),
      ]);
      setBorrowings(borrowRes.data);
      setStudents(studentRes.data.filter((s) => s.isActive));
      setAvailableCopies(copyRes.data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(statusFilter);
  }, [statusFilter]);

  const handleIssueBook = async (e) => {
    e.preventDefault();
    if (!studentId || !bookCopyId) {
      setError('Please select both a student and an available book copy.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      await issueBook({
        studentId: Number(studentId),
        bookCopyId: Number(bookCopyId),
        dueDate: dueDate || null,
      });
      setSuccess('Book issued successfully!');
      setStudentId('');
      setBookCopyId('');
      setDueDate(getDefaultDueDate());
      await loadData(statusFilter);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnBook = async (id) => {
    try {
      setError('');
      setSuccess('');
      await returnBook(id);
      setSuccess('Book returned and copy marked AVAILABLE.');
      await loadData(statusFilter);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const filteredBorrowings = borrowings.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.studentName?.toLowerCase().includes(q) ||
      b.studentUniversityId?.toLowerCase().includes(q) ||
      b.bookTitle?.toLowerCase().includes(q) ||
      b.accessionNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Feedback Alerts */}
      {error && (
        <div className="rounded-xl border border-[#DC5252]/30 bg-[#FDECEC] px-4 py-3 text-sm text-[#8C2626]">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-[#16A36A]/30 bg-[#E8F7F0] px-4 py-3 text-sm text-[#0E6B45]">
          {success}
        </div>
      )}

      {/* Issue Book Card */}
      <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <BookPlus className="h-5 w-5 text-[#6D45B8]" />
          <h3 className="text-base font-semibold text-[#1F1B2D]">
            Issue Book to Student
          </h3>
        </div>

        <form
          onSubmit={handleIssueBook}
          className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-end"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#4B4558]">
              Active Student
            </label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full rounded-xl border border-[#E8DFF1] bg-white px-3 py-2.5 text-sm text-[#1F1B2D] focus:border-[#6D45B8] focus:outline-none"
              required
            >
              <option value="">Select student...</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.studentId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#4B4558]">
              Available Book Copy
            </label>
            <select
              value={bookCopyId}
              onChange={(e) => setBookCopyId(e.target.value)}
              className="w-full rounded-xl border border-[#E8DFF1] bg-white px-3 py-2.5 text-sm text-[#1F1B2D] focus:border-[#6D45B8] focus:outline-none"
              required
            >
              <option value="">Select available copy...</option>
              {availableCopies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.accessionNumber} — {c.bookTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#4B4558]">
              Due Date (Default 14 Days)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-[#E8DFF1] bg-white px-3 py-2.5 text-sm text-[#1F1B2D] focus:border-[#6D45B8] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#6D45B8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#562BA0] disabled:opacity-50"
          >
            {submitting ? 'Issuing...' : 'Issue Book'}
          </button>
        </form>
      </div>

      {/* Borrowing Records Table */}
      <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#1F1B2D]">
              Borrowing Records
            </h3>
            <p className="text-xs text-[#746E81]">
              View active loans, overdue books, and process returns.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#746E81]" />
              <input
                type="text"
                placeholder="Search student, book, accession..."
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
            Loading borrowing records...
          </p>
        ) : filteredBorrowings.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#746E81]">
            No borrowing records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8DFF1] text-xs font-semibold uppercase text-[#746E81]">
                  <th className="py-3 pr-4">Accession No.</th>
                  <th className="py-3 pr-4">Book Title</th>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Borrowed</th>
                  <th className="py-3 pr-4">Due Date</th>
                  <th className="py-3 pr-4">Returned</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFF1]">
                {filteredBorrowings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F8F7FC]/60">
                    <td className="py-3 pr-4 font-mono text-xs text-[#1F1B2D]">
                      {b.accessionNumber}
                    </td>
                    <td className="py-3 pr-4 font-medium text-[#1F1B2D]">
                      {b.bookTitle}
                    </td>
                    <td className="py-3 pr-4 text-[#4B4558]">
                      {b.studentName}{' '}
                      <span className="text-xs text-[#746E81]">
                        ({b.studentUniversityId})
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#4B4558]">{b.borrowedDate}</td>
                    <td className="py-3 pr-4 text-[#4B4558]">{b.dueDate}</td>
                    <td className="py-3 pr-4 text-[#746E81]">
                      {b.returnedDate || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-3 text-right">
                      {b.status !== 'RETURNED' ? (
                        <button
                          onClick={() => handleReturnBook(b.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D45B8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#562BA0]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Process Return
                        </button>
                      ) : (
                        <span className="text-xs text-[#746E81]">Completed</span>
                      )}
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
