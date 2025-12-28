import apiService from './apiService';

/**
 * RBAC Service
 * Handles Role-Based Access Control operations for creating teachers and students
 */

/**
 * Create a teacher under the authenticated institute
 * @param {object} teacherData - Teacher data object
 * @param {object} userData - User data object for the teacher account
 * @returns {Promise} Created teacher object
 */
export const createTeacher = async (teacherData, userData) => {
  try {
    const response = await apiService.post('/api/v1/rbac/institute/create-teacher', {
      teacher_data: teacherData,
      user_data: userData,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create a student under the authenticated institute
 * @param {object} studentData - Student data object
 * @param {object} userData - User data object for the student account
 * @param {number} teacherId - Optional teacher ID to assign the student to (query param)
 * @returns {Promise} Created student object
 */
export const createStudent = async (studentData, userData, teacherId = null) => {
  try {
    const params = teacherId ? { teacher_id: teacherId } : {};
    const response = await apiService.post('/api/v1/rbac/institute/create-student', {
      student_data: studentData,
      user_data: userData,
    }, {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

