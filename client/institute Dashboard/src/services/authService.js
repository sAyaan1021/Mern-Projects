import apiService from './apiService';

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

/**
 * Login user with username/email and password
 * @param {string} username - Username or email
 * @param {string} password - User password
 * @returns {Promise} Login response with token and user data
 */
export const login = async (username, password) => {
  try {
    const response = await apiService.post('/api/v1/auth/login', {
      username, // Backend handles both email and username
      password,
    });
    
    // Store token and user data
    if (response.data.access_token) {
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // Calculate token expiration time
      const expiresIn = response.data.expires_in || 86400; // Default 24 hours
      const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();
      localStorage.setItem('token_expires_at', expiresAt);
    }
    
    return response.data;
  } catch (error) {
    // Handle and rethrow error for component to handle
    throw error;
  }
};

/**
 * Logout user
 * Clears local storage and optionally calls logout endpoint
 */
export const logout = async () => {
  try {
    // Clear local storage
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    localStorage.removeItem('token_expires_at');
    
    // Optionally call logout endpoint if available
    // await apiService.post('/api/v1/auth/logout');
    
    return { success: true };
  } catch (error) {
    // Even if API call fails, clear local storage
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    localStorage.removeItem('token_expires_at');
    throw error;
  }
};

/**
 * Get current user from localStorage
 * @returns {Object|null} User object or null
 */
export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

/**
 * Get access token from localStorage
 * @returns {string|null} Access token or null
 */
export const getAccessToken = () => {
  return localStorage.getItem('access_token');
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if token exists and is not expired
 */
export const isAuthenticated = () => {
  const token = getAccessToken();
  if (!token) return false;
  
  // Check if token is expired
  const expiresAt = localStorage.getItem('token_expires_at');
  if (expiresAt) {
    const expirationTime = new Date(expiresAt).getTime();
    const currentTime = Date.now();
    if (currentTime >= expirationTime) {
      // Token expired, clear storage
      logout();
      return false;
    }
  }
  
  return true;
};

/**
 * Refresh token (if endpoint exists)
 * @returns {Promise} New token data
 */
export const refreshToken = async () => {
  try {
    const response = await apiService.post('/api/v1/auth/refresh');
    
    if (response.data.access_token) {
      localStorage.setItem('access_token', response.data.access_token);
      const expiresIn = response.data.expires_in || 86400;
      const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();
      localStorage.setItem('token_expires_at', expiresAt);
    }
    
    return response.data;
  } catch (error) {
    // If refresh fails, logout user
    logout();
    throw error;
  }
};

