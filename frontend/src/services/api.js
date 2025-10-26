import axios from 'axios';

const API_BASE_URL = 'http://localhost:8086/api/v1';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// User API
export const users = {
  updateProfile: (data) => api.put('/users/me', data),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getUserDocuments: (uuid) => api.get(`/users/${uuid}/documents`),
};

// Document API
export const documents = {
  upload: (data) => {
    const formData = new FormData();
    
    // Add the actual file if it exists
    if (data.file) {
      formData.append('file', data.file);
    }
    
    // Add all other fields
    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'file' && value !== undefined && value !== null) {
        formData.append(key, value.toString());
      }
    });
    
    // Debug: Log what we're sending
    console.log('Uploading with fields:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value instanceof File ? `File: ${value.name}` : value);
    }
    
    return api.post('/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getDocument: (uuid) => api.get(`/documents/${uuid}`),
  getDocumentFile: (uuid) => api.get(`/documents/${uuid}/file`),
  updateDocument: (uuid, data) => api.put(`/documents/${uuid}`, data),
  deleteDocument: (uuid) => api.delete(`/documents/${uuid}`),
};

// Feed and Search API
export const feed = {
  getFeed: () => api.get('/feed'),
  search: (query, type) => api.get('/search', { params: { q: query, type } }),
};

export default api;