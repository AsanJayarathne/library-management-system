import axiosClient from './axiosClient'

//get copies, with optional filters
export const getCopies = (params) => axiosClient.get('/book-copies', { params })

//get one copy
export const getCopy = (id) => axiosClient.get(`/book-copies/${id}`)

//get book names for the dropdown
export const getBookOptions = () => axiosClient.get('/book-copies/book-options')

//add new copies
export const addCopies = (data) => axiosClient.post('/book-copies', data)

//update a copy
export const updateCopy = (id, data) => axiosClient.put(`/book-copies/${id}`, data)

//delete a copy
export const deleteCopy = (id) => axiosClient.delete(`/book-copies/${id}`)