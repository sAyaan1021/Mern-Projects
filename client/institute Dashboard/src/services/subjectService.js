import apiService from './apiService';

/**
 * Subject Service
 * Handles all subject-related API calls
 */

/**
 * Create a new subject
 * @param {object} subjectData - Subject data
 *   - name: string (required)
 *   - code: string (optional)
 *   - description: string (optional)
 *   - max_marks: integer (optional, default: 100)
 * @returns {Promise} Created subject object
 */
export const createSubject = async (subjectData) => {
  try {
    const response = await apiService.post('/api/v1/subjects/', subjectData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all subjects for the institute
 * @param {object} params - Query parameters (institute_id is auto-detected)
 * @returns {Promise} Array of subjects
 */
export const getSubjects = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/subjects/', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get subject by ID
 * @param {number} subjectId - Subject ID
 * @returns {Promise} Subject object
 */
export const getSubjectById = async (subjectId) => {
  try {
    const response = await apiService.get(`/api/v1/subjects/${subjectId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update a subject
 * @param {number} subjectId - Subject ID
 * @param {object} subjectData - Subject data to update
 * @returns {Promise} Updated subject object
 */
export const updateSubject = async (subjectId, subjectData) => {
  try {
    const response = await apiService.put(`/api/v1/subjects/${subjectId}`, subjectData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a subject (soft delete - sets is_active to false)
 * @param {number} subjectId - Subject ID
 * @returns {Promise} Success response
 */
export const deleteSubject = async (subjectId) => {
  try {
    const response = await apiService.delete(`/api/v1/subjects/${subjectId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

