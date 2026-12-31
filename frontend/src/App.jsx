import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './components/DashboardLayout'
import LoginPage from './pages/auth/LoginPage'
import ChangePasswordPage from './pages/auth/ChangePasswordPage'
import LibrarianDashboard from './pages/librarian/LibrarianDashboard'
import BookManagement from './pages/librarian/BookManagement'
import CategoryManagement from './pages/librarian/CategoryManagement'
import BookCopyManagement from './pages/librarian/BookCopyManagement'
import StudentManagement from './pages/librarian/StudentManagement'
import BorrowingReturns from './pages/librarian/BorrowingReturns'
import StudentDashboard from './pages/student/StudentDashboard'
import BookCatalogue from './pages/student/BookCatalogue'
import MyBorrowedBooks from './pages/student/MyBorrowedBooks'
import MyBorrowingHistory from './pages/student/MyBorrowingHistory'

function AuthenticatedLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const displayUser = {
    name: user?.fullName || user?.username || 'User',
    subtitle:
      user?.role === 'LIBRARIAN'
        ? 'Librarian'
        : user?.studentId || 'Student',
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <DashboardLayout
      role={user?.role || 'STUDENT'}
      user={displayUser}
      onLogout={handleLogout}
    />
  )
}

function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F8F7FC] text-sm text-[#746E81]">
        Loading...
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />
  return (
    <Navigate
      to={user.role === 'LIBRARIAN' ? '/librarian/dashboard' : '/student/dashboard'}
      replace
    />
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Protected layout shared by authenticated users */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AuthenticatedLayout />}>
              <Route path="/change-password" element={<ChangePasswordPage />} />

              {/* Librarian Routes */}
              <Route element={<ProtectedRoute allowedRoles={['LIBRARIAN']} />}>
                <Route path="/librarian/dashboard" element={<LibrarianDashboard />} />
                <Route path="/librarian/books" element={<BookManagement />} />
                <Route path="/librarian/categories" element={<CategoryManagement />} />
                <Route path="/librarian/copies" element={<BookCopyManagement />} />
                <Route path="/librarian/students" element={<StudentManagement />} />
                <Route path="/librarian/borrowings" element={<BorrowingReturns />} />
              </Route>

              {/* Student Routes */}
              <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/catalogue" element={<BookCatalogue />} />
                <Route path="/student/borrowed" element={<MyBorrowedBooks />} />
                <Route path="/student/history" element={<MyBorrowingHistory />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
