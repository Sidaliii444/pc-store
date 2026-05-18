import API from './axios';

export const createOrder = (data) => API.post('/orders', data);
export const getOrders = () => API.get('/orders');
export const getUserOrders = () => API.get('/orders/myorders');
export const getOrderById = (id) => API.get(`/orders/${id}`);
export const payOrder = (id, data) => API.put(`/orders/${id}/pay`, data);
export const updateShippingStatus = (id, data) => API.put(`/orders/${id}/shipping`, data);
