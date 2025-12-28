import apiService from './apiService';

/**
 * Student Skills Service
 * Handles all student skills-related API calls
 */

/**
 * Get all skills for a student
 * @param {number} studentId - Student ID (required query parameter)
 * @returns {Promise} Array of skills
 */
export const getStudentSkills = async (studentId) => {
  try {
    const response = await apiService.get('/api/v1/student-skills/', {
      params: { student_id: studentId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get a specific skill by ID
 * @param {number} skillId - Skill ID
 * @returns {Promise} Skill object
 */
export const getSkillById = async (skillId) => {
  try {
    const response = await apiService.get(`/api/v1/student-skills/${skillId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Create a skill for a student
 * @param {number} studentId - Student ID (required query parameter)
 * @param {object} skillData - Skill data
 *   - skill_name: string (required)
 *   - proficiency_level: string (required) - "beginner", "intermediate", "advanced", "expert"
 *   - description: string (optional)
 *   - certified: boolean (optional, default: false)
 * @returns {Promise} Created skill object
 */
export const createStudentSkill = async (studentId, skillData) => {
  try {
    const response = await apiService.post('/api/v1/student-skills/', skillData, {
      params: { student_id: studentId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update a student skill
 * @param {number} skillId - Skill ID
 * @param {object} skillData - Skill data to update
 * @returns {Promise} Updated skill object
 */
export const updateStudentSkill = async (skillId, skillData) => {
  try {
    const response = await apiService.put(`/api/v1/student-skills/${skillId}`, skillData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a student skill
 * @param {number} skillId - Skill ID
 * @returns {Promise} Success response
 */
export const deleteStudentSkill = async (skillId) => {
  try {
    const response = await apiService.delete(`/api/v1/student-skills/${skillId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

