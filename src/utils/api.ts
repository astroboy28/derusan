import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const auth = localStorage.getItem('derusan-auth');
  if (auth) {
    const { state } = JSON.parse(auth);
    if (state?.token) {
      config.headers.Authorization = `Bearer ${state.token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('derusan-auth');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Blog
export const blogApi = {
  getPosts: (params?: any) => api.get('/blog/posts', { params }),
  getPost: (slug: string) => api.get(`/blog/posts/${slug}`),
  getCategories: () => api.get('/blog/categories'),
  getAdminPosts: (params?: any) => api.get('/blog/admin/posts', { params }),
  createPost: (data: any) => api.post('/blog/admin/posts', data),
  updatePost: (id: string, data: any) => api.put(`/blog/admin/posts/${id}`, data),
  deletePost: (id: string) => api.delete(`/blog/admin/posts/${id}`)
};

// Contact
export const contactApi = {
  submit: (data: any) => api.post('/contact', data),
  subscribe: (data: any) => api.post('/newsletter/subscribe', data),
  getMessages: (params?: any) => api.get('/admin/messages', { params }),
  updateMessageStatus: (id: string, status: string) => api.put(`/admin/messages/${id}/status`, { status }),
  getSubscribers: (params?: any) => api.get('/admin/subscribers', { params }),
  getStats: () => api.get('/admin/stats')
};

// Admin
export const adminApi = {
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUser: (id: string, data: any) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getServices: () => api.get('/admin/services'),
  updateService: (id: string, data: any) => api.put(`/admin/services/${id}`, data)
};
