import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const persistedAuth = localStorage.getItem('auth-storage');
  if (persistedAuth) {
    try {
      const { state } = JSON.parse(persistedAuth);
      const token = state?.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore malformed persisted auth state and proceed.
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestPath = error.config?.url || '';
    const isAuthEndpoint =
      requestPath.includes('/auth/login') || requestPath.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      toast.error('Session expired. Please login again.');
      // Clear auth state
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;