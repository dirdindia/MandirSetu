import axios from 'axios';

const LOCAL_API_URL = 'http://localhost:5000/api';
const PROD_API_URL = 'https://mandirsetu-ydkr.onrender.com/api';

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
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['auth-token'] = token;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
