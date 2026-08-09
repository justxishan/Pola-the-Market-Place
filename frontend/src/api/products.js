import API from './axios';

export const fetchCategories = async () => {
  const { data } = await API.get('/categories');
  return data;
};

export const fetchProducts = async (params = {}) => {
  const { data } = await API.get('/products', { params });
  return data; // { items, total, page, pages }
};

export const fetchMyProducts = async () => {
  const { data } = await API.get('/products/mine');
  return data;
};

export const createProduct = async (payload) => {
  const { data } = await API.post('/products', payload);
  return data.product;
};

export const updateProduct = async (id, payload) => {
  const { data } = await API.put(`/products/${id}`, payload);
  return data.product;
};

export const placeOrder = async (payload) => {
  const { data } = await API.post('/orders', payload);
  return data.order;
};

export const fetchMyOrders = async () => {
  const { data } = await API.get('/orders/mine');
  return data;
};
