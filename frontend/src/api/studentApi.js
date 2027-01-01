import axiosClient from './axiosClient'

export const getStudents = (search = '') =>
  axiosClient.get('/students', { params: search ? { search } : {} })
export const createStudent = (data) => axiosClient.post('/students', data)
export const updateStudent = (id, data) => axiosClient.put(`/students/${id}`, data)
