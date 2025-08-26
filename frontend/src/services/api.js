import axios from 'axios';

const API_BASE_URL = '';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.axiosInstance = axios.create({baseURL: this.baseURL});
  }

  getToken() {
    return localStorage.getItem('token');
  }

  setToken(token) {
    localStorage.setItem('token', token);
  }

  removeToken() {
    localStorage.removeItem('token');
  }

  getAuthHeaders() {
    const token = this.getToken();
    return token ? {Authorization: `Bearer ${token}`} : {};
  }

  async request(endpoint, options = {}) {
    const url = endpoint;
    const headers = {...this.getAuthHeaders(), ...options.headers};

    let data = options.body || null;

    // If body is FormData, DO NOT set Content-Type header (browser/axios does it automatically)
    if (data && !(data instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      if (typeof data === 'object') {
        data = JSON.stringify(data);
      }
    }
    // If it's FormData, do nothing — let Axios set multipart/form-data automatically


    try {
      const response = await this.axiosInstance.request({
        url,
        method: options.method || 'GET',
        headers,
        data,
        params: options.params || {}, // for query params if needed
      });

      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Unknown error';
      throw new Error(message);
    }
  }

  // Authentication
  async login(username, password) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: {username, password}, // will be JSON-stringified automatically
    });

    if (response?.token) {
      this.setToken(response.token);
    }

    return response;
  }

  async register(userData) {
    return this.request('/api/users', {
      method: 'POST',
      body: userData,
    });
  }

  async forgotPassword(email) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  }

  async resetPassword(token, password) {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: { token, password },
    });
  }

  // Users
  async getUser(username) {
    return this.request(`/api/users/${username}`);
  }

  async updateUser(username, userData) {
    return this.request(`/api/users/${username}`, {
      method: 'PUT',
      body: userData,
    });
  }

  async deleteUser(username) {
    return this.request(`/api/users/${username}`, {
      method: 'DELETE',
    });
  }

  async getPagedUsers(page = 0, size = 10) {
    return this.request(`/api/users/paged`, {
      params: {page, size}
    });
  }

  async searchUsers(username) {
    return this.request(`/api/users/search/${encodeURIComponent(username)}`);
  }

  // Movies
  async getMovie(id) {
    return this.request(`/api/movies/${id}`);
  }

  async getPagedMovies(page = 0, size = 10, filters = {}) {
    // filters: {title, directorName, genre, year}
    return this.request(`/api/movies/paged`, {
      params: {page, size, ...filters}
    });
  }

  async searchMoviesByTitle(title, page = 0, size = 10) {
    return this.request(`/api/movies/by-title`, {
      params: {title, page, size}
    });
  }

  async searchMoviesByGenre(genre, page = 0, size = 10) {
    return this.request(`/api/movies/by-genre`, {
      params: {genre, page, size}
    });
  }

  async searchMoviesByYear(year, page = 0, size = 10) {
    return this.request(`/api/movies/by-year`, {
      params: {year, page, size}
    });
  }

  async searchMoviesByDirector(directorName, page = 0, size = 10) {
    return this.request(`/api/movies/by-director`, {
      params: {directorName, page, size}
    });
  }

  async createMovie(formData) {
    return this.request('/api/movies', {
      method: 'POST',
      body: formData,
    });
  }

  async updateMovie(id, formData) {
    return this.request(`/api/movies/${id}`, {
      method: 'PUT',
      body: formData,
    });
  }

  async deleteMovie(id) {
    return this.request(`/api/movies/${id}`, {
      method: 'DELETE',
    });
  }

  async deleteMovieByTitle(title) {
    return this.request(`/api/movies/title/${encodeURIComponent(title)}`, {
      method: 'DELETE',
    });
  }

  // Directors
  async getDirector(id) {
    return this.request(`/api/directors/${id}`);
  }

  async getPagedDirectors(page = 0, size = 10) {
    return this.request(`/api/directors/paged`, {
      params: {page, size}
    });
  }

  async searchDirectorsByName(name, page = 0, size = 10) {
    return this.request(`/api/directors/by-name`, {
      params: {name, page, size}
    });
  }

  async createDirector(directorData) {
    return this.request('/api/directors', {
      method: 'POST',
      body: directorData,
    });
  }

  async updateDirector(id, directorData) {
    return this.request(`/api/directors/${id}`, {
      method: 'PUT',
      body: directorData,
    });
  }

  async deleteDirector(id) {
    return this.request(`/api/directors/${id}`, {
      method: 'DELETE',
    });
  }

  // Movie Lists
  async getUserList(userId, listType) {
    return this.request(`/api/lists/${userId}/${listType}`);
  }

  async addMovieToList(userId, listType, movieId) {
    return this.request(`/api/lists/${userId}/${listType}/${movieId}`, {
      method: 'POST',
    });
  }

  async removeMovieFromList(userId, listType, movieId) {
    return this.request(`/api/lists/${userId}/${listType}/${movieId}`, {
      method: 'DELETE',
    });
  }

  async ping() {
    // You can call a lightweight endpoint like '/api/health' or just '/' if it returns 200
    return this.request('/api/health');
  }

  // Ratings
  async rateMovie(ratingDTO) {
    // Adds or updates a rating
    return this.request('/api/ratings', {
      method: 'POST',
      body: ratingDTO, // Axios will JSON.stringify automatically
    });
  }

  async getAverageRating(movieId) {
    // Returns average rating for a movie
    return this.request(`/api/ratings/movie/${movieId}/average`);
  }

  async getUserRating(userId, movieId) {
    // Returns the rating a specific user gave a specific movie
    return this.request(`/api/ratings/movie/${movieId}/user/${userId}`);
  }

  // Roles
  async getRoles() {
    return this.request('/api/roles');
  }

}

export const apiService = new ApiService();
export default apiService;
