import apiClient from "./apiService";

// Single marks upload request body (POST /marks/upload)
export interface MarksEntryPayload {
  student_id: number;
  subject_id: number;
  academic_year_id: number;
  exam_type_id: number;
  marks_obtained: number;
  max_marks: number;
  exam_date?: string;
  remarks?: string;
}

// Response for a single marks record
export interface MarksRecord {
  id: number;
  student_id: number;
  subject_id: number;
  academic_year_id: number;
  exam_type_id: number;
  marks_obtained: number;
  max_marks: number;
  percentage: number;
  grade: string;
  is_pass: boolean;
  exam_date: string | null;
  remarks: string | null;
  teacher_id: number;
  institute_id: number;
  created_at: string;
  updated_at: string;
}

// POST /marks/upload – create one marks entry
export const uploadMarks = async (payload: MarksEntryPayload) => {
  const response = await apiClient.post<MarksRecord>("/marks/upload", payload);
  return response.data;
};

// POST /marks/upload-bulk – create multiple marks entries at once
export interface BulkMarksPayload {
  marks: MarksEntryPayload[];
}

export type BulkMarksResponse = MarksRecord[];

export const uploadMarksBulk = async (payload: BulkMarksPayload) => {
  const response = await apiClient.post<BulkMarksResponse>("/marks/upload-bulk", payload);
  return response.data;
};

// CSV template generation params
export interface MarksCSVTemplateParams {
  subject_id: number;
  academic_year_id: number;
  exam_type_id: number;
  class_name?: string;
  class_teacher_id?: number;
}

// Update marks payload
export interface UpdateMarksPayload {
  marks_obtained?: number;
  max_marks?: number;
  exam_date?: string;
  remarks?: string;
}

// Query parameters for getting student marks
export interface StudentMarksQueryParams {
  academic_year_id?: number;
  subject_id?: number;
  exam_type_id?: number;
}

// Extended marks record with related data
export interface MarksRecordWithDetails extends MarksRecord {
  subject?: {
    id: number;
    name: string;
    code: string;
  };
  academic_year?: {
    id: number;
    name: string;
  };
  exam_type?: {
    id: number;
    name: string;
  };
}

// Comprehensive marks response - matches actual API structure
export interface ComprehensiveMarksResponse {
  subjects: Array<{
    subject: {
      id: number;
      name: string;
      code: string;
      max_marks: number;
      is_active: boolean;
    };
    total_marks_obtained: number;
    total_max_marks: number;
    overall_percentage: number;
    overall_grade: string;
    is_pass: boolean;
    exam_type_breakdown: Array<{
      exam_type_id: number;
      exam_type_name: string;
      exam_type_code: string;
      marks_obtained: number;
      max_marks: number;
      percentage: number;
      grade: string;
      is_pass: boolean;
      exam_date: string;
    }>;
    exam_count: number;
    passed_exams: number;
    failed_exams: number;
    best_exam_percentage: number;
    worst_exam_percentage: number;
    best_exam_type: string;
    worst_exam_type: string;
    all_marks: Array<{
      id: number;
      student_id: number;
      subject_id: number;
      academic_year_id: number;
      exam_type_id: number;
      marks_obtained: number;
      max_marks: number;
      percentage: number;
      grade: string;
      is_pass: boolean;
      exam_date: string;
    }>;
  }>;
}

/**
 * Generate a pre-filled CSV template for marks upload
 */
export const generateMarksCSVTemplate = async (params: MarksCSVTemplateParams): Promise<Blob> => {
  const response = await apiClient.get("/marks/generate-csv-template", {
    params,
    responseType: "blob",
  });
  return response.data;
};

/**
 * Upload marks from a CSV file
 */
export const uploadMarksCSV = async (file: File): Promise<MarksRecord[]> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post<MarksRecord[]>("/marks/upload-csv", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Update an existing marks entry
 */
export const updateMarks = async (
  marksId: number,
  payload: UpdateMarksPayload
): Promise<MarksRecord> => {
  const response = await apiClient.put<MarksRecord>(`/marks/${marksId}`, payload);
  return response.data;
};

/**
 * Delete a marks entry
 */
export const deleteMarks = async (marksId: number): Promise<void> => {
  await apiClient.delete(`/marks/${marksId}`);
};

/**
 * Get all marks for a specific student
 */
export const getStudentMarks = async (
  studentId: number,
  params?: StudentMarksQueryParams
): Promise<MarksRecordWithDetails[]> => {
  const response = await apiClient.get<MarksRecordWithDetails[]>(`/marks/student/${studentId}`, {
    params,
  });
  return response.data;
};

/**
 * Get comprehensive marks data for a student
 */
export const getStudentMarksComprehensive = async (
  studentId: number,
  params?: { academic_year_id?: number }
): Promise<ComprehensiveMarksResponse> => {
  const response = await apiClient.get<ComprehensiveMarksResponse>(
    `/marks/student/${studentId}/comprehensive`,
    {
      params,
    }
  );
  return response.data;
};





