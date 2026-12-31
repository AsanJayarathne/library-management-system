import axiosClient from './axiosClient';

// Issue an available book copy to an active student
export const issueBook = (data) => axiosClient.post('/borrowings', data);

// Process a book return by borrowing ID
export const returnBook = (id) => axiosClient.post(`/borrowings/${id}/return`);

// View all borrowing records (optional status filter: BORROWED, RETURNED, OVERDUE)
export const getAllBorrowings = (status) =>
  axiosClient.get('/borrowings', { params: status ? { status } : {} });

// View all overdue borrowings
export const getOverdueBorrowings = () => axiosClient.get('/borrowings/overdue');

// View currently borrowed books for a student
export const getStudentCurrentBorrowings = (studentId) =>
  axiosClient.get(`/borrowings/student/${studentId}/current`);

// View complete borrowing history for a student
export const getStudentBorrowingHistory = (studentId) =>
  axiosClient.get(`/borrowings/student/${studentId}/history`);
