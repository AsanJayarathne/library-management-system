import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './components/DashboardLayout';
import LibrarianDashboard from './pages/librarian/LibrarianDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentManagement from './pages/librarian/StudentManagement';
import CategoryManagement from './pages/librarian/CategoryManagement';
import BookCopyManagement from './pages/librarian/BookCopyManagement';
import BorrowingReturns from './pages/librarian/BorrowingReturns';
import MyBorrowedBooks from './pages/student/MyBorrowedBooks';
import MyBorrowingHistory from './pages/student/MyBorrowingHistory';

function App() {
  //temporary preview user until AuthContext is connected
  const previewUser = {
    name: 'Dr. Evelyn Harper',
    subtitle: 'Head Librarian',
    role: 'LIBRARIAN',
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <DashboardLayout
              role={previewUser.role}
              user={previewUser}
              onLogout={() => alert('Signed out!')}
            />
          }
        >
          {/* Librarian Routes */}
          <Route path="/librarian/dashboard" element={<LibrarianDashboard />} />
          <Route path="/librarian/books" element={<div>Book Management</div>} />
          <Route path="/librarian/categories" element={<CategoryManagement />} />
          <Route path="/librarian/copies" element={<BookCopyManagement />} />
          <Route path="/librarian/students" element={<StudentManagement />} />

          <Route path="/librarian/borrowings" element={<BorrowingReturns />} />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/catalogue" element={<div>Book Catalogue</div>} />
          <Route path="/student/borrowed" element={<MyBorrowedBooks />} />
          <Route path="/student/history" element={<MyBorrowingHistory />} />
          <Route path="/change-password" element={<div>Change Password</div>} />
        </Route>

        <Route path="*" element={<Navigate to="/librarian/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
