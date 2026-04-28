import api from './api';
export const login = (data) => api.post('/auth/login', data);
export const verifyOTP = (data) => api.post('/auth/admin/verify-otp', data);
export const requestOTP = (data) => api.post('/auth/admin/request-otp', data);
export const register = (data) => api.post('/auth/register', data);
