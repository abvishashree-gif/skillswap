import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'skillswap_jwt_token';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://skillswap-backend-2026-9nqt.onrender.com/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      setStoredToken(null);
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler('Your session has expired. Please sign in again.');
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (!error.response) {
    return 'Cannot reach the SkillSwap Flask backend (http://localhost:8080). Start it with: cd backend && python run.py';
  }

  const data = error.response.data;
  if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
    const firstFieldMsg = Object.values(data.fieldErrors)[0];
    if (firstFieldMsg) return firstFieldMsg;
  }

  if (data?.message) {
    return data.message;
  }

  if (error.response.status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (error.response.status === 404) {
    return 'Requested record was not found.';
  }
  if (error.response.status === 503) {
    return 'The SQLite database is unavailable. Please restart the Flask backend.';
  }

  return fallback;
}

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
};

export const studentApi = {
  getMe: () => apiClient.get('/students/me').then((r) => r.data),
  getById: (id) => apiClient.get(`/students/${id}`).then((r) => r.data),
  updateMe: (payload) => apiClient.put('/students/me', payload).then((r) => r.data),
};

export const skillApi = {
  add: (payload) => apiClient.post('/skills', payload).then((r) => r.data),
  list: (studentId) =>
    apiClient
      .get('/skills', { params: studentId ? { studentId } : undefined })
      .then((r) => r.data),
  search: (params) => apiClient.get('/skills/search', { params }).then((r) => r.data),
  searchTeach: (params) => apiClient.get('/skills/teach', { params }).then((r) => r.data),
  searchLearn: (params) => apiClient.get('/skills/learn', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/skills/${id}`).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/skills/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/skills/${id}`).then((r) => r.data),
};

export const requestApi = {
  send: (payload) => apiClient.post('/requests', payload).then((r) => r.data),
  getSent: () => apiClient.get('/requests/sent').then((r) => r.data),
  getReceived: () => apiClient.get('/requests/received').then((r) => r.data),
  getAccepted: () => apiClient.get('/requests/accepted').then((r) => r.data),
  accept: (id) => apiClient.put(`/requests/${id}/accept`).then((r) => r.data),
  reject: (id) => apiClient.put(`/requests/${id}/reject`).then((r) => r.data),
  cancel: (id) => apiClient.delete(`/requests/${id}`).then((r) => r.data),
};

export const sessionApi = {
  schedule: (payload) => apiClient.post('/sessions', payload).then((r) => r.data),
  getAll: () => apiClient.get('/sessions').then((r) => r.data),
  getUpcoming: () => apiClient.get('/sessions/upcoming').then((r) => r.data),
  getCompleted: () => apiClient.get('/sessions/completed').then((r) => r.data),
  update: (id, payload) => apiClient.put(`/sessions/${id}`, payload).then((r) => r.data),
  complete: (id) => apiClient.put(`/sessions/${id}/complete`).then((r) => r.data),
  cancel: (id) => apiClient.put(`/sessions/${id}/cancel`).then((r) => r.data),
};

export const feedbackApi = {
  submit: (payload) => apiClient.post('/feedback', payload).then((r) => r.data),
  getMine: () => apiClient.get('/feedback/me').then((r) => r.data),
  getForStudent: (studentId) =>
    apiClient.get(`/feedback/student/${studentId}`).then((r) => r.data),
};

export const dashboardApi = {
  getStats: () => apiClient.get('/dashboard').then((r) => r.data),
};

export const chatApi = {
  getPeople: (query = '') =>
    apiClient.get('/chat/people', { params: query ? { q: query } : undefined }).then((r) => r.data),
  getConversations: () => apiClient.get('/chat/conversations').then((r) => r.data),
  getMessages: (studentId) => apiClient.get(`/chat/${studentId}`).then((r) => r.data),
  sendMessage: (studentId, message) => apiClient.post(`/chat/${studentId}`, { message }).then((r) => r.data),
};

export const adminApi = {
  getOverview: () => apiClient.get('/admin/overview').then((r) => r.data),
  getStudents: (query = '') => apiClient.get('/admin/students', { params: query ? { q: query } : undefined }).then((r) => r.data),
  setStudentStatus: (studentId, isActive) =>
    apiClient.patch(`/admin/students/${studentId}/status`, { isActive }).then((r) => r.data),
  getSkills: () => apiClient.get('/admin/skills').then((r) => r.data),
  deleteSkill: (skillId) => apiClient.delete(`/admin/skills/${skillId}`).then((r) => r.data),
  getRequests: () => apiClient.get('/admin/requests').then((r) => r.data),
};

export default apiClient;

