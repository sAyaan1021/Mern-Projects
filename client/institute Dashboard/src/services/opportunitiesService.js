import apiService from './apiService';

/**
 * Opportunities Service
 * Handles all opportunities-related API calls (view-only for institute role)
 */

/**
 * Get personalized opportunities (colleges, jobs, internships, courses, certifications, challenges)
 * @param {object} params - Query parameters
 *   - level: string (optional) - "school" or "college" (auto-detected from institute type)
 *   - category: string (optional) - "college", "job", "internship", "course", "certification", "challenge"
 *   - search: string (optional)
 *   - skip: integer (default: 0)
 *   - limit: integer (default: 100)
 * @returns {Promise} Array of opportunities
 */
export const getOpportunities = async (params = {}) => {
  try {
    const response = await apiService.get('/api/v1/opportunities/', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

