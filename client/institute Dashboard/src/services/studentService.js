import apiService from './apiService';

/**
 * Student Service
 * Handles all student-related API calls
 */

/**
 * Get list of students with filters
 * @param {object} params - Query parameters
 *   - institute_id: integer (auto-set)
 *   - teacher_id: integer (optional)
 *   - current_class: string (optional)
 *   - is_active: boolean (optional)
 *   - search: string (optional)
 *   - skip: integer (default: 0)
 *   - limit: integer (default: 100)
 * @returns {Promise} Array of students
 */
export const getStudents = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/students/', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get student by ID
 * @param {number} studentId - Student ID
 * @returns {Promise} Student object
 */
export const getStudentById = async (studentId) => {
  try {
    const response = await apiService.get(`/api/v1/students/${studentId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all students under a specific class teacher
 * @param {number} teacherId - Class teacher ID
 * @param {object} params - Query parameters (skip, limit)
 * @returns {Promise} Array of students
 */
export const getStudentsByClassTeacher = async (teacherId, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/students/by-class-teacher/${teacherId}`, {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update a student
 * @param {number} studentId - Student ID
 * @param {object} studentData - Student data to update
 * @returns {Promise} Updated student object
 */
export const updateStudent = async (studentId, studentData) => {
  try {
    const response = await apiService.put(`/api/v1/students/${studentId}`, studentData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a student (soft delete - sets is_active to false)
 * @param {number} studentId - Student ID
 * @returns {Promise} Success response
 */
export const deleteStudent = async (studentId) => {
  try {
    const response = await apiService.delete(`/api/v1/students/${studentId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

