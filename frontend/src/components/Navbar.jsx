import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/librarian/dashboard': 'Librarian Dashboard',
  '/librarian/books': 'Book Management',
  '/librarian/categories': 'Category Management',
  '/librarian/copies': 'Book Copies Management',
  '/librarian/students': 'Student Management',
  '/librarian/borrowings': 'Borrowing & Returns',
  '/student/dashboard': 'Student Dashboard',
  '/student/catalogue': 'Book Catalogue',
  '/student/borrowed': 'My Borrowed Books',
  '/student/history': 'My Borrowing History',
  '/change-password': 'Change Password',
};

export default function Navbar({ user, onMenuClick }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'University Library';

  const initials = (user?.name || 'UL')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-16 items-center justify-between border-b border-[#E8DFF1] bg-white px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-1.5 text-[#746E81] hover:bg-[#F8F7FC] md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-semibold text-[#1F1B2D]">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE5FA] text-xs font-bold text-[#6D45B8]">
          {initials}
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-sm font-semibold text-[#1F1B2D] leading-tight">
            {user?.name || 'Dr. Evelyn Harper'}
          </p>
          <p className="text-xs text-[#746E81]">
            {user?.subtitle || 'Librarian'}
          </p>
        </div>
      </div>
    </header>
  );
}
