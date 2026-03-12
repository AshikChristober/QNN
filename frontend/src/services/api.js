import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = token;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Endpoints
export const apiService = {
  // Authentication
  register: (email, password) => api.post('/register', { email, password }),
  login: (email, password) => api.post('/login', { email, password }),
  
  // Data
  generateData: () => api.post('/generate-data'),
  analyzeData: () => api.post('/analyze'),
  getLiveData: () => api.get('/live-data'),
  
  // User
  getUserData: () => api.get('/user-data'),
};

export default api;