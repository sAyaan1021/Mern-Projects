import apiClient from "./apiService";

export interface TeacherSummary {
  id: number;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  specialization: string | null;
  experience_years: number | null;
  total_students: number;
  user_id: string;
  is_active: boolean;
  institute_id: number;
}

export interface TeacherListParams {
  is_active?: boolean;
}

export const listInstituteTeachers = async (params: TeacherListParams = {}) => {
  const response = await apiClient.get<TeacherSummary[]>("/teachers/institute", {
    params,
  });
  return response.data;
};

/**
 * Get all teachers in a specific institute
 */
export const getInstituteTeachersById = async (
  instituteId: number,
  params: TeacherListParams = {}
) => {
  const response = await apiClient.get<TeacherSummary[]>(`/teachers/institute/${instituteId}`, {
    params,
  });
  return response.data;
};





