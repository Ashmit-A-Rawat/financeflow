import axios from 'axios';

// Use absolute URLs for development
const USER_SERVICE_URL = 'http://localhost:8081';
const TRANSACTION_SERVICE_URL = 'http://localhost:8082';

// Create axios instance
const api = axios.create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (userData) => api.post(`${USER_SERVICE_URL}/api/auth/signup`, userData),
  login: (email, password) => api.post(`${USER_SERVICE_URL}/api/auth/signin`, { 
    username: email,  // Changed from 'email' to 'username' to match your backend
    password: password 
  })
};

export const userAPI = {
  getCurrentUser: () => api.get(`${USER_SERVICE_URL}/api/users/me`), // NEW ENDPOINT
  getUser: (id) => api.get(`${USER_SERVICE_URL}/api/users/${id}`),
  getAllUsers: () => api.get(`${USER_SERVICE_URL}/api/users`),
  updateSavingsGoal: (id, goal) => api.put(`${USER_SERVICE_URL}/api/users/${id}/savings-goal?goal=${goal}`),
  health: () => api.get(`${USER_SERVICE_URL}/api/users/health`)
};

export const transactionAPI = {
  createTransaction: (transactionData) => api.post(`${TRANSACTION_SERVICE_URL}/api/transactions`, transactionData),
  getUserTransactions: (userId) => api.get(`${TRANSACTION_SERVICE_URL}/api/transactions/user/${userId}`),
  getUserBalance: (userId) => api.get(`${TRANSACTION_SERVICE_URL}/api/transactions/user/${userId}/balance`),
  getTransactionsByCategory: (userId, category) => api.get(`${TRANSACTION_SERVICE_URL}/api/transactions/user/${userId}/category/${category}`),
  getAllTransactions: () => api.get(`${TRANSACTION_SERVICE_URL}/api/transactions`),
  health: () => api.get(`${TRANSACTION_SERVICE_URL}/api/transactions/health`)
};