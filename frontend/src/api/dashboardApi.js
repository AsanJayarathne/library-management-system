import axiosClient from './axiosClient'

export const getLibrarianDashboard = () => axiosClient.get('/dashboard/librarian')
export const getStudentDashboard = () => axiosClient.get('/dashboard/student')
