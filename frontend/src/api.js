import axios from 'axios';

// Use a relative base URL and let Vite's dev server proxy /api to Django.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || '/api/',
});

// Add a request interceptor to attach the Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshRequest;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthRequest = /\/(login|register|token\/refresh)\/$/.test(originalRequest?.url || '');

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry || isAuthRequest) {
      return Promise.reject(error);
    }

    const refresh = localStorage.getItem('refresh');
    if (!refresh) {
      localStorage.removeItem('access');
      localStorage.removeItem('username');
      if (window.location.pathname !== '/login') window.location.assign('/login');
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      refreshRequest ||= api.post('token/refresh/', { refresh });
      const response = await refreshRequest;
      const access = response.data.access;
      localStorage.setItem('access', access);
      originalRequest.headers.Authorization = `Bearer ${access}`;
      return api(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      localStorage.removeItem('username');
      if (window.location.pathname !== '/login') window.location.assign('/login');
      return Promise.reject(refreshError);
    } finally {
      refreshRequest = null;
    }
  }
);

export default api;
