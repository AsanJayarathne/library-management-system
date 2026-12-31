import axiosClient from './axiosClient'

export const loginApi = (credentials) => axiosClient.post('/auth/login', credentials)
export const getMeApi = () => axiosClient.get('/auth/me')
export const changePasswordApi = (data) => axiosClient.post('/auth/change-password', data)
