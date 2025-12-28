import apiService from './apiService';

/**
 * Academic Year Service
 * Handles all academic year-related API calls
 */

/**
 * Create a new academic year
 * @param {object} academicYearData - Academic year data
 *   - name: string (required) - e.g., "2024-2025"
 *   - class_name: string (required) - e.g., "10th", "12th"
 *   - start_date: date (required) - YYYY-MM-DD
 *   - end_date: date (required) - YYYY-MM-DD
 *   - is_current: boolean (optional, default: false)
 * @returns {Promise} Created academic year object
 */
export const createAcademicYear = async (academicYearData) => {
  try {
    const response = await apiService.post('/api/v1/academic-years/', academicYearData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all academic years for the institute
 * @param {object} params - Query parameters (institute_id is auto-detected)
 * @returns {Promise} Array of academic years
 */
export const getAcademicYears = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/academic-years/', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get current academic year for the institute
 * @param {object} params - Query parameters (institute_id is auto-detected)
 * @returns {Promise} Current academic year object
 */
export const getCurrentAcademicYear = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/academic-years/current', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update an academic year
 * @param {number} academicYearId - Academic year ID
 * @param {object} academicYearData - Academic year data to update
 * @returns {Promise} Updated academic year object
 */
export const updateAcademicYear = async (academicYearId, academicYearData) => {
  try {
    const response = await apiService.put(`/api/v1/academic-years/${academicYearId}`, academicYearData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Set an academic year as current
 * @param {number} academicYearId - Academic year ID
 * @returns {Promise} Updated academic year object
 */
export const setCurrentAcademicYear = async (academicYearId) => {
  try {
    const response = await apiService.put(`/api/v1/academic-years/${academicYearId}/set-current`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

