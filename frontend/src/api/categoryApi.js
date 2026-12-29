import axiosClient from './axiosClient'

//get all categories (or search by name)
export const getCategories = (search = '') => axiosClient.get('/categories', { params: { search } })

//add a new category
export const createCategory = (data) => axiosClient.post('/categories', data)

//update a category
export const updateCategory = (id, data) => axiosClient.put(`/categories/${id}`, data)

//delete acategory
export const deleteCategory = (id) => axiosClient.delete(`/categories/${id}`)