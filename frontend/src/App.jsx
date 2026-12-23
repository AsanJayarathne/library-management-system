import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import StudentManagement from "./pages/librarian/StudentManagement";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/librarian/students" replace />} />
        <Route path="/librarian/students" element={<StudentManagement />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
