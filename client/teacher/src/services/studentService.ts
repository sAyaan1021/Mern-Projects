import apiClient from "./apiService";

export interface StudentListParams {
  current_class?: string;
  is_active?: boolean;
  search?: string;
  skip?: number;
  limit?: number;
}

export interface StudentSummary {
  id: number;
  enrollment_number: string;
  first_name: string;
  last_name: string;
  email: string;
  current_class: string;
  aggregate_attendance: number;
  aggregate_marks: number;
  total_subjects?: number;
  passed_subjects?: number;
  user_id: string;
  is_active: boolean;
  teacher_id: number;
  class_teacher_id: number;
  institute_id: number;
}

export interface CreateStudentPayload {
  first_name: string;
  last_name: string;
  email: string;
  enrollment_number: string;
  current_class?: string;
  roll_number?: string;
  phone?: string;
  parent_phone?: string;
  address?: string;
  date_of_birth?: string;
  class_teacher_id?: number;
}

export interface CreatedStudentResponse {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  enrollment_number: string;
  current_class: string | null;
  teacher_id: number;
  class_teacher_id: number | null;
  institute_id: number;
  aggregate_attendance: number;
  aggregate_marks: number;
  total_subjects: number;
  passed_subjects: number;
  user_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const listStudents = async (params: StudentListParams = {}) => {
  const response = await apiClient.get<StudentSummary[]>("/students/", {
    params,
  });
  return response.data;
};

export const createStudent = async (payload: CreateStudentPayload) => {
  const {
    first_name,
    last_name,
    email,
    enrollment_number,
    current_class,
    roll_number,
    phone,
    parent_phone,
    address,
    date_of_birth,
    class_teacher_id,
  } = payload;

  const requestBody = {
    student_data: {
      first_name,
      last_name,
      email,
      enrollment_number,
      current_class,
      roll_number,
      phone,
      parent_phone,
      address,
      date_of_birth,
      class_teacher_id,
    },
    user_data: {
      username: email.split("@")[0],
      email,
      password: `${enrollment_number || "student"}@123`,
      role: "student",
    },
  };

  const response = await apiClient.post<CreatedStudentResponse>("/rbac/teacher/create-student", requestBody);
  return response.data;
};

export interface StudentDetail extends StudentSummary {
  phone: string | null;
  date_of_birth: string | null;
  gender: string | null;
  address: string | null;
  admission_date: string | null;
  roll_number?: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  parent_email: string | null;
  blood_group: string | null;
  aadhar_number: string | null;
}

/**
 * Get detailed information about a specific student
 */
export const getStudentById = async (studentId: number): Promise<StudentDetail> => {
  const response = await apiClient.get<StudentDetail>(`/students/${studentId}`);
  return response.data;
};

/**
 * Get all students under a specific class teacher
 */
export interface StudentsByClassTeacherParams {
  skip?: number;
  limit?: number;
}

export const getStudentsByClassTeacher = async (
  teacherId: number,
  params: StudentsByClassTeacherParams = {}
) => {
  const response = await apiClient.get<StudentSummary[]>(`/students/by-class-teacher/${teacherId}`, {
    params,
  });
  return response.data;
};


