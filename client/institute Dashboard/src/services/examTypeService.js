import apiService from './apiService';

/**
 * Exam Type Service
 * Handles all exam type-related API calls
 */

/**
 * Create a new exam type
 * @param {object} examTypeData - Exam type data
 *   - name: string (required)
 *   - code: string (optional)
 *   - description: string (optional)
 *   - weightage: float (optional, default: 0.0)
 * @returns {Promise} Created exam type object
 */
export const createExamType = async (examTypeData) => {
  try {
    const response = await apiService.post('/api/v1/exam-types/', examTypeData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all exam types for the institute
 * @param {object} params - Query parameters (institute_id is auto-detected)
 * @returns {Promise} Array of exam types
 */
export const getExamTypes = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/exam-types/', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get exam type by ID
 * @param {number} examTypeId - Exam type ID
 * @returns {Promise} Exam type object
 */
export const getExamTypeById = async (examTypeId) => {
  try {
    const response = await apiService.get(`/api/v1/exam-types/${examTypeId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update an exam type
 * @param {number} examTypeId - Exam type ID
 * @param {object} examTypeData - Exam type data to update
 * @returns {Promise} Updated exam type object
 */
export const updateExamType = async (examTypeId, examTypeData) => {
  try {
    const response = await apiService.put(`/api/v1/exam-types/${examTypeId}`, examTypeData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete an exam type
 * @param {number} examTypeId - Exam type ID
 * @returns {Promise} Success response
 */
export const deleteExamType = async (examTypeId) => {
  try {
    const response = await apiService.delete(`/api/v1/exam-types/${examTypeId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

