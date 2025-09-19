import axios from 'axios';

export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: parseInt(process.env.REACT_APP_API_TIMEOUT) || 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/users/', userData),
};

// Users API
export const usersAPI = {
  getUsers: (params = {}) => api.get('/users/', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  getUserByEmail: (email) => api.get(`/users/email/${email}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// Publishers API
export const publishersAPI = {
  getPublishers: (params = {}) => api.get('/publishers/', { params }),
  getPublisher: (id) => api.get(`/publishers/${id}`),
  createPublisher: (data) => api.post('/publishers/', data),
  deletePublisher: (id) => api.delete(`/publishers/${id}`),
};

// Genres API
export const genresAPI = {
  getGenres: (params = {}) => api.get('/genres/', { params }),
  getGenre: (id) => api.get(`/genres/${id}`),
  createGenre: (data) => api.post('/genres/', data),
  deleteGenre: (id) => api.delete(`/genres/${id}`),
};

// Comics API
export const comicsAPI = {
  getComics: (params = {}) => api.get('/comics/', { params }),
  getComic: (id) => api.get(`/comics/${id}`),
  createComic: (formData) => api.post('/comics/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateComic: (id, data) => api.put(`/comics/${id}`, data),
  updateComicImage: (id, file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.put(`/comics/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteComic: (id) => api.delete(`/comics/${id}`),
};

// Reviews API
export const reviewsAPI = {
  getReviewsByComic: (comicId, params = {}) => api.get(`/comics/${comicId}/reviews`, { params }),
  getReviewsByUser: (userId, params = {}) => api.get(`/users/${userId}/reviews`, { params }),
  getReview: (id) => api.get(`/reviews/${id}`),
  createReview: (formData) => api.post('/reviews/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateReview: (id, data) => api.put(`/reviews/${id}`, data),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
};

// Ratings API
export const ratingsAPI = {
  addRating: (data) => api.post('/ratings/', data),
  getUserRating: (userId, comicId) => api.get(`/ratings/user/${userId}/comic/${comicId}`),
  getRatingStats: (comicId) => api.get(`/ratings/comic/${comicId}/stats`),
};

// Favorites API
export const favoritesAPI = {
  addFavorite: (data) => api.post('/favorites/', data),
  getUserFavorites: (userId, params = {}) => api.get(`/favorites/user/${userId}`, { params }),
  removeFavorite: (userId, comicId) => api.delete(`/favorites/user/${userId}/comic/${comicId}`),
};

export default api;

