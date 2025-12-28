import apiService from './apiService';

/**
 * Documents Service
 * Handles all document-related API calls (view-only for institute role)
 */

/**
 * Get all documents (filtered by access control)
 * @param {object} params - Query parameters
 *   - student_user_id: UUID (optional)
 *   - is_public: boolean (optional)
 *   - document_type: string (optional)
 *   - skip: integer (default: 0)
 *   - limit: integer (default: 100)
 * @returns {Promise} Array of documents
 */
export const getDocuments = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/documents/', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get a specific document by ID
 * @param {number} documentId - Document ID
 * @returns {Promise} Document object
 */
export const getDocumentById = async (documentId) => {
  try {
    const response = await apiService.get(`/api/v1/documents/${documentId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all documents for a specific student
 * @param {string} studentUserId - Student user ID (UUID)
 * @returns {Promise} Array of public documents for the student
 */
export const getStudentDocuments = async (studentUserId) => {
  try {
    const response = await apiService.get(`/api/v1/documents/student/${studentUserId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

