import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Tags,
  Copy,
  Users,
  ArrowLeftRight,
  Library,
  BookMarked,
  History,
  KeyRound,
  LogOut,
  X,
} from 'lucide-react';

const librarianLinks = [
  { to: '/librarian/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/librarian/books', label: 'Book Management', icon: BookOpen },
  { to: '/librarian/categories', label: 'Categories', icon: Tags },
  { to: '/librarian/copies', label: 'Book Copies', icon: Copy },
  { to: '/librarian/students', label: 'Students', icon: Users },
  { to: '/librarian/borrowings', label: 'Borrowing & Returns', icon: ArrowLeftRight },
];

const studentLinks = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/catalogue', label: 'Book Catalogue', icon: Library },
  { to: '/student/borrowed', label: 'My Borrowed Books', icon: BookMarked },
  { to: '/student/history', label: 'Borrowing History', icon: History },
];

export default function Sidebar({ role = 'LIBRARIAN', isOpen, onClose, onLogout }) {
  const links = role === 'LIBRARIAN' ? librarianLinks : studentLinks;
  const portalLabel = role === 'LIBRARIAN' ? 'Librarian Portal' : 'Student Portal';

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-[#E8DFF1] bg-white transition-transform duration-200 md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D45B8] text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#1F1B2D] leading-tight">ULMS</h1>
              <p className="text-xs text-[#746E81]">{portalLabel}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#746E81] hover:bg-[#F8F7FC] md:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#6D45B8] text-white shadow-sm'
                      : 'text-[#4B4558] hover:bg-[#EDE5FA] hover:text-[#250059]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#E8DFF1] px-3 py-3 space-y-1">
          <NavLink
            to="/change-password"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6D45B8] text-white'
                  : 'text-[#4B4558] hover:bg-[#EDE5FA] hover:text-[#250059]'
              }`
            }
          >
            <KeyRound className="h-4 w-4 shrink-0" />
            <span>Change Password</span>
          </NavLink>

          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#4B4558] transition-colors hover:bg-[#FDECEC] hover:text-[#8C2626]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
