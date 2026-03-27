import axios from 'axios';

const api = axios.create({
  // Prefer same-origin (via Vite proxy) so httpOnly auth cookies work in dev.
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true, // sends the httpOnly cookie automatically
});

export default api;