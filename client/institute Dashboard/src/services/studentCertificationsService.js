import apiService from './apiService';

/**
 * Student Certifications Service
 * Handles all student certifications-related API calls
 */

/**
 * Get all certifications for a student
 * @param {number} studentId - Student ID (required query parameter)
 * @returns {Promise} Array of certifications
 */
export const getStudentCertifications = async (studentId) => {
  try {
    const response = await apiService.get('/api/v1/student-certifications/', {
      params: { student_id: studentId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get a specific certification by ID
 * @param {number} certificationId - Certification ID
 * @returns {Promise} Certification object
 */
export const getCertificationById = async (certificationId) => {
  try {
    const response = await apiService.get(`/api/v1/student-certifications/${certificationId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create a certification for a student
 * @param {number} studentId - Student ID (required query parameter)
 * @param {object} certificationData - Certification data
 *   - certification_name: string (required)
 *   - issuing_organization: string (required)
 *   - issue_date: date (required) - YYYY-MM-DD
 *   - expiry_date: date (optional) - YYYY-MM-DD
 *   - certificate_number: string (optional)
 *   - certificate_url: string (optional)
 * @returns {Promise} Created certification object
 */
export const createStudentCertification = async (studentId, certificationData) => {
  try {
    const response = await apiService.post('/api/v1/student-certifications/', certificationData, {
      params: { student_id: studentId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update a student certification
 * @param {number} certificationId - Certification ID
 * @param {object} certificationData - Certification data to update
 * @returns {Promise} Updated certification object
 */
export const updateStudentCertification = async (certificationId, certificationData) => {
  try {
    const response = await apiService.put(`/api/v1/student-certifications/${certificationId}`, certificationData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a student certification
 * @param {number} certificationId - Certification ID
 * @returns {Promise} Success response
 */
export const deleteStudentCertification = async (certificationId) => {
  try {
    const response = await apiService.delete(`/api/v1/student-certifications/${certificationId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

