import apiClient from './apiClient';

export interface StudentCertification {
  id: number;
  title: string;
  issuing_organization: string;
  issue_date: string;
  verification_status: boolean;
  certificate_url?: string;
  credential_id?: string;
  student_id: number;
  created_at: string;
  updated_at?: string;
}

export interface CreateCertificationRequest {
  title: string;
  issuing_organization: string;
  issue_date: string;
  verification_status?: boolean;
  certificate_url?: string;
  credential_id?: string;
}

export interface UpdateCertificationRequest {
  title?: string;
  issuing_organization?: string;
  issue_date?: string;
  verification_status?: boolean;
  certificate_url?: string;
  credential_id?: string;
}

export const studentCertificationsService = {
  // Get all certifications for a student
  getCertifications: async (studentId?: number): Promise<StudentCertification[]> => {
    const params = studentId ? { student_id: studentId } : {};
    const response = await apiClient.get<StudentCertification[]>('/student-certifications/', { params });
    return response.data;
  },

  // Get certification by ID
  getCertification: async (certificationId: number): Promise<StudentCertification> => {
    const response = await apiClient.get<StudentCertification>(`/student-certifications/${certificationId}`);
    return response.data;
  },

  // Create a new certification
  createCertification: async (
    certification: CreateCertificationRequest,
    studentId?: number
  ): Promise<StudentCertification> => {
    const params = studentId ? { student_id: studentId } : {};
    const response = await apiClient.post<StudentCertification>('/student-certifications/', certification, { params });
    return response.data;
  },

  // Update a certification
  updateCertification: async (
    certificationId: number,
    certification: UpdateCertificationRequest
  ): Promise<StudentCertification> => {
    const response = await apiClient.put<StudentCertification>(
      `/student-certifications/${certificationId}`,
      certification
    );
    return response.data;
  },

  // Delete a certification
  deleteCertification: async (certificationId: number): Promise<void> => {
    await apiClient.delete(`/student-certifications/${certificationId}`);
  },
};

