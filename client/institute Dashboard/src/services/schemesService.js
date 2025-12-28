import apiService from './apiService';

/**
 * Beneficiary Schemes Service
 * Handles all beneficiary schemes-related API calls (view-only for institute role)
 */

/**
 * Get all beneficiary schemes with filters
 * @param {object} params - Query parameters
 *   - level: string (optional) - "state" or "national"
 *   - state: string (optional) - State name
 *   - category: string (optional)
 *   - is_active: boolean (optional)
 *   - is_featured: boolean (optional)
 *   - search: string (optional)
 *   - skip: integer (default: 0)
 *   - limit: integer (default: 100)
 * @returns {Promise} Array of schemes
 */
export const getSchemes = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/schemes/', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get detailed information about a specific scheme
 * @param {number} schemeId - Scheme ID
 * @returns {Promise} Scheme object
 */
export const getSchemeById = async (schemeId) => {
  try {
    const response = await apiService.get(`/api/v1/schemes/${schemeId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all state-level schemes for a specific state
 * @param {string} stateName - State name
 * @param {object} params - Query parameters
 *   - category: string (optional)
 *   - is_active: boolean (optional)
 *   - is_featured: boolean (optional)
 *   - search: string (optional)
 *   - skip: integer (default: 0)
 *   - limit: integer (default: 100)
 * @returns {Promise} Array of state schemes
 */
export const getStateSchemes = async (stateName, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/schemes/state/${stateName}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all national-level schemes
 * @param {object} params - Query parameters
 *   - category: string (optional)
 *   - is_active: boolean (optional)
 *   - is_featured: boolean (optional)
 *   - search: string (optional)
 *   - skip: integer (default: 0)
 *   - limit: integer (default: 100)
 * @returns {Promise} Array of national schemes
 */
export const getNationalSchemes = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/schemes/national', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get schemes relevant to the institute's state (auto-detected) + all national schemes
 * @param {object} params - Query parameters
 *   - category: string (optional)
 *   - is_active: boolean (optional)
 *   - is_featured: boolean (optional)
 *   - search: string (optional)
 *   - skip: integer (default: 0)
 *   - limit: integer (default: 100)
 * @returns {Promise} Array of schemes (state + national)
 */
export const getMyStateSchemes = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/schemes/my-state', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

