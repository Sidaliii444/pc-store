import API from './axios';

export const getCategories = () => API.get('/categories');
export const getCategoryBySlug = (slug) => API.get(`/categories/${slug}`);
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);
