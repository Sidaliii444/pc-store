import API from './axios';

export const login = (data) => API.post('/users/login', data);
export const register = (data) => API.post('/users', data);
export const getProfile = () => API.get('/users/profile');
export const updateProfile = (data) => API.put('/users/profile', data);
export const getUsers = () => API.get('/users');
export const deleteUser = (id) => API.delete(`/users/${id}`);
