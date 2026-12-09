import axios from 'axios';

// All requests go to /api, which Vite proxies to the Express server (see vite.config.js).
// In production set VITE_API_URL to the deployed backend, e.g. https://imovies-api.onrender.com/api
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('imovies_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token has expired, log out locally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('imovies_token')) {
      localStorage.removeItem('imovies_token');
      localStorage.removeItem('imovies_user');
      window.dispatchEvent(new Event('imovies-logout'));
    }
    return Promise.reject(err);
  }
);

export const errMsg = (err) => err.response?.data?.message || err.message || 'Something went wrong';

export default api;
