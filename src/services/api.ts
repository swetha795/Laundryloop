import axios from 'axios';

/**
 * Shared Axios client configured for future MERN backend integration.
 *
 * Set VITE_API_BASE_URL in `.env` (for example: http://localhost:5000/api)
 * once the separate Node.js, Express.js, and MongoDB backend is ready.
 *
 * Until the backend is connected, UI screens operate in local demo mode
 * using client-side sample data managed in AppContext.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const IS_DEMO_MODE = !import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('laundryloop_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.localStorage.removeItem('laundryloop_token');
    }
    return Promise.reject(error);
  }
);

export default api;
