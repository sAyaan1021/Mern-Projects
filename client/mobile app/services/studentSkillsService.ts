import apiClient from './apiClient';

export interface StudentSkill {
  id: number;
  name: string;
  sub_category: string;
  proficiency: number; // 0-100
  student_id: number;
  created_at: string;
  updated_at?: string;
}

export interface CreateSkillRequest {
  name: string;
  sub_category: string;
  proficiency: number;
}

export interface UpdateSkillRequest {
  name?: string;
  sub_category?: string;
  proficiency?: number;
}

export const studentSkillsService = {
  // Get all skills for a student
  getSkills: async (studentId?: number): Promise<StudentSkill[]> => {
    const params = studentId ? { student_id: studentId } : {};
    const response = await apiClient.get<StudentSkill[]>('/student-skills/', { params });
    return response.data;
  },

  // Get skill by ID
  getSkill: async (skillId: number): Promise<StudentSkill> => {
    const response = await apiClient.get<StudentSkill>(`/student-skills/${skillId}`);
    return response.data;
  },

  // Create a new skill
  createSkill: async (skill: CreateSkillRequest, studentId?: number): Promise<StudentSkill> => {
    const params = studentId ? { student_id: studentId } : {};
    const response = await apiClient.post<StudentSkill>('/student-skills/', skill, { params });
    return response.data;
  },

  // Update a skill
  updateSkill: async (skillId: number, skill: UpdateSkillRequest): Promise<StudentSkill> => {
    const response = await apiClient.put<StudentSkill>(`/student-skills/${skillId}`, skill);
    return response.data;
  },

  // Delete a skill
  deleteSkill: async (skillId: number): Promise<void> => {
    await apiClient.delete(`/student-skills/${skillId}`);
  },
};

