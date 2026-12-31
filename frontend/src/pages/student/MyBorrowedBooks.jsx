import { useEffect, useState } from 'react';
import { BookMarked, CalendarClock } from 'lucide-react';
import { errorMessage } from '../../api/axiosClient';
import { getStudentCurrentBorrowings } from '../../api/borrowingApi';
import StatusBadge from '../../components/StatusBadge';

const MAX_BOOKS = 3;

export default function MyBorrowedBooks({ studentId: propStudentId }) {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Use prop, logged-in user from localStorage, or fallback 1 for local preview
  const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const studentId = propStudentId || savedUser.studentId || 1;

  useEffect(() => {
    const loadCurrent = async () => {
      try {
        setLoading(true);
        const res = await getStudentCurrentBorrowings(studentId);
        setBorrowings(res.data);
        setError('');
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadCurrent();
  }, [studentId]);

  const getDueNote = (dueDateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr);
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return `${Math.abs(diffDays)} day(s) overdue`;
    if (diffDays === 0) return 'Due today';
    return `Due in ${diffDays} day(s)`;
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-[#DC5252]/30 bg-[#FDECEC] px-4 py-3 text-sm text-[#8C2626]">
          {error}
        </div>
      )}

      {/* Summary Banner */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDE5FA] text-[#6D45B8]">
            <BookMarked className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#1F1B2D]">
              Currently Borrowed Books
            </h3>
            <p className="text-xs text-[#746E81]">
              {Math.max(0, MAX_BOOKS - borrowings.length)} borrowing slot(s) remaining
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-[#6D45B8]">
            {borrowings.length} / {MAX_BOOKS}
          </p>
        </div>
      </div>

      {/* Active Loans List */}
      <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
        {loading ? (
          <p className="py-8 text-center text-sm text-[#746E81]">
            Loading your borrowed books...
          </p>
        ) : borrowings.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#746E81]">
            You have no currently borrowed books.
          </p>
        ) : (
          <div className="divide-y divide-[#E8DFF1]">
            {borrowings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h4 className="text-sm font-semibold text-[#1F1B2D]">
                    {b.bookTitle}
                  </h4>
                  <p className="mt-0.5 text-xs text-[#746E81]">
                    Accession: <span className="font-mono">{b.accessionNumber}</span> · ISBN:{' '}
                    <span className="font-mono">{b.bookIsbn || '—'}</span> · Borrowed:{' '}
                    {b.borrowedDate}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#4B4558]">
                    <CalendarClock className="h-4 w-4 text-[#746E81]" />
                    <span>
                      Due {b.dueDate} ({getDueNote(b.dueDate)})
                    </span>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
