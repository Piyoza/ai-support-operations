import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const requestAPI = {
  getStats: () => api.get('/requests/stats/dashboard'),
  getAll: (params) => api.get('/requests', { params }),
  getById: (id) => api.get(`/requests/${id}`),
  create: (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, val]) => {
      if (key === 'attachments' && val?.length) {
        [...val].forEach((f) => formData.append('attachments', f));
      } else if (val !== undefined && val !== null && key !== 'attachments') {
        formData.append(key, val);
      }
    });
    return api.post('/requests', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  update: (id, data) => api.patch(`/requests/${id}`, data),
  addComment: (id, text) => api.post(`/requests/${id}/comments`, { text }),
};

export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getAssignees: () => api.get('/users/assignees'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
};

export const evidenceAPI = {
  getAll: (params) => api.get('/evidence', { params }),
  upload: (formData) => api.post('/evidence', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const reportAPI = {
  getAll: () => api.get('/reports'),
  generate: (data) => api.post('/reports/generate', data),
  export: (id, format) => api.get(`/reports/${id}/export`, { params: { format }, responseType: 'blob' }),
};

export const aiAPI = {
  insights: () => api.get('/ai/insights'),
  analyze: (id) => api.post(`/ai/analyze/${id}`),
  handover: (filter) => api.post('/ai/handover', { filter }),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (ids) => api.put('/notifications/read', { ids }),
  markAllRead: () => api.put('/notifications/read-all'),
};

export const attendanceAPI = {
  clockIn: (data) => api.post('/attendance/clock-in', data),
  clockOut: () => api.post('/attendance/clock-out'),
  getCurrentSession: () => api.get('/attendance/current-session'),
  getHistory: () => api.get('/attendance/history'),
};

export const activityAPI = {
  getAll: (params) => api.get('/activity', { params }),
};

export const chatbotAPI = {
  sendMessage: (data) => api.post('/chatbot/message', data),
  createTicket: (data) => api.post('/chatbot/create-ticket', data),
  getHistory: (ticketId) => api.get(`/chatbot/history/${ticketId}`),
};

export default api;
