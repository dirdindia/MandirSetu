import axios from 'axios';

const LOCAL_API_URL = 'http://localhost:5000/api';
const PROD_API_URL = 'https://mandirsetu-ydkr.onrender.com/api';

/**
 * Automatically selects the API base URL for local development vs. production,
 * with optional override via VITE_API_URL.
 */
export const getUrl = () => {
  if (import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  const isLocalhost =
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

  return isLocalhost || import.meta.env?.DEV ? LOCAL_API_URL : PROD_API_URL;
};

const api = axios.create({
  baseURL: getUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to attach the auth token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth-token');
    if (token) {
      config.headers['auth-token'] = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle global errors (e.g., 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login if unauthorized
      localStorage.removeItem('auth-token');
      localStorage.removeItem('user-role');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
