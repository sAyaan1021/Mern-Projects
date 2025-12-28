import apiService from './apiService';

/**
 * Teacher Service
 * Handles all teacher-related API calls
 */

/**
 * Get all teachers in a specific institute
 * @param {number} instituteId - Institute ID
 * @param {object} params - Query parameters (is_active)
 * @returns {Promise} Array of teachers
 */
export const getTeachersByInstitute = async (instituteId, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/teachers/institute/${instituteId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get teacher by ID
 * @param {number} teacherId - Teacher ID
 * @returns {Promise} Teacher object
 */
export const getTeacherById = async (teacherId) => {
  try {
    const response = await apiService.get(`/api/v1/teachers/${teacherId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update a teacher
 * @param {number} teacherId - Teacher ID
 * @param {object} teacherData - Teacher data to update
 * @returns {Promise} Updated teacher object
 */
export const updateTeacher = async (teacherId, teacherData) => {
  try {
    const response = await apiService.put(`/api/v1/teachers/${teacherId}`, teacherData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a teacher (soft delete - sets is_active to false)
 * @param {number} teacherId - Teacher ID
 * @returns {Promise} Success response
 */
export const deleteTeacher = async (teacherId) => {
  try {
    const response = await apiService.delete(`/api/v1/teachers/${teacherId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

