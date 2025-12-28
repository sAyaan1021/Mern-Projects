import apiService from './apiService';

/**
 * Attendance Service
 * Handles all attendance-related API calls (view-only for institute role)
 */

/**
 * Get attendance records for a specific student
 * @param {number} studentId - Student ID
 * @param {object} params - Query parameters
 *   - academic_year_id: integer (optional)
 *   - subject_id: integer (optional, null for class-level)
 *   - start_date: date (optional, YYYY-MM-DD)
 *   - end_date: date (optional, YYYY-MM-DD)
 * @returns {Promise} Array of attendance records
 */
export const getStudentAttendance = async (studentId, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/attendance/student/${studentId}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get attendance for a specific class
 * @param {string} className - Class name (e.g., "10th")
 * @param {object} params - Query parameters
 *   - academic_year_id: integer (optional)
 *   - attendance_date: date (optional, YYYY-MM-DD)
 * @returns {Promise} Array of attendance records
 */
export const getClassAttendance = async (className, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/attendance/class/${className}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get attendance records for a specific date
 * @param {string} attendanceDate - Date (YYYY-MM-DD)
 * @param {object} params - Query parameters
 *   - academic_year_id: integer (optional)
 *   - class_name: string (optional)
 * @returns {Promise} Array of attendance records
 */
export const getAttendanceByDate = async (attendanceDate, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/attendance/date/${attendanceDate}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get attendance statistics for a student
 * @param {number} studentId - Student ID
 * @param {object} params - Query parameters
 *   - academic_year_id: integer (optional)
 *   - start_date: date (optional, YYYY-MM-DD)
 *   - end_date: date (optional, YYYY-MM-DD)
 * @returns {Promise} Attendance statistics object
 */
export const getStudentAttendanceStatistics = async (studentId, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/attendance/statistics/student/${studentId}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get comprehensive attendance analytics for a student
 * @param {number} studentId - Student ID
 * @param {object} params - Query parameters
 *   - academic_year_id: integer (optional)
 *   - start_date: date (optional, YYYY-MM-DD)
 *   - end_date: date (optional, YYYY-MM-DD)
 * @returns {Promise} Comprehensive attendance analytics object
 */
export const getStudentAttendanceAnalytics = async (studentId, params = {}) => {
  try {
    const response = await apiService.get(`/api/v1/attendance/analytics/student/${studentId}`, { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get aggregated attendance analytics for a teacher's classes
 * @param {object} params - Query parameters
 *   - teacher_id: integer (optional, defaults to all teachers in institute)
 *   - academic_year_id: integer (optional)
 *   - class_name: string (optional)
 *   - start_date: date (optional, YYYY-MM-DD)
 *   - end_date: date (optional, YYYY-MM-DD)
 * @returns {Promise} Teacher attendance analytics object
 */
export const getTeacherAttendanceAnalytics = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/attendance/teacher/analytics', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

