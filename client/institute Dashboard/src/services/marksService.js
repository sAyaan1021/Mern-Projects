import apiService from './apiService';

/**
 * Marks Service
 * Handles all marks-related API calls (view-only for institute role)
 */

/**
 * Get marks for a specific student
 * @param {number} studentId - Student ID
 * @param {object} params - Query parameters
 *   - academic_year_id: integer (optional)
 *   - subject_id: integer (optional)
 *   - exam_type_id: integer (optional)
 * @returns {Promise} Array of marks records
 */
export const getStudentMarks = async (studentId, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/marks/student/${studentId}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get comprehensive marks data for a student
 * @param {number} studentId - Student ID
 * @param {object} params - Query parameters
 *   - academic_year_id: integer (optional, defaults to current)
 * @returns {Promise} Comprehensive marks data object
 */
export const getStudentComprehensiveMarks = async (studentId, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/marks/student/${studentId}/comprehensive`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

