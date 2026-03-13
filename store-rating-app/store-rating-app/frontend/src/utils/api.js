import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
};

export const usersAPI = {
  getAll: (params) => API.get('/users', { params }),
  getOne: (id) => API.get(`/users/${id}`),
  create: (data) => API.post('/users', data),
  updatePassword: (data) => API.patch('/users/password', data),
};

export const storesAPI = {
  getAll: (params) => API.get('/stores', { params }),
  getOne: (id) => API.get(`/stores/${id}`),
  create: (data) => API.post('/stores', data),
  getDashboard: () => API.get('/stores/dashboard'),
};

export const ratingsAPI = {
  submit: (data) => API.post('/ratings', data),
};

export const dashboardAPI = {
  getStats: () => API.get('/dashboard'),
};

export default API;
