import apiClient from "./apiService";

// Types for attendance status
export type AttendanceStatus = "Present" | "Absent" | "Late" | "Excused";

// Single attendance entry payload
export interface AttendanceEntryPayload {
  student_id: number;
  attendance_date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  academic_year_id: number;
  subject_id?: number | null; // null for class-level attendance
  remarks?: string;
}

// Attendance record response
export interface AttendanceRecord {
  id: number;
  student_id: number;
  attendance_date: string;
  status: AttendanceStatus;
  is_present: boolean;
  subject_id: number | null;
  academic_year_id: number;
  remarks: string | null;
  teacher_id: number;
  institute_id: number;
  created_at: string;
  updated_at: string;
  subject?: {
    id: number;
    name: string;
    code: string;
    max_marks: number;
    is_active: boolean;
  } | null;
  academic_year?: {
    id: number;
    name: string;
    class_name: string;
    start_date: string;
    end_date: string;
    is_current: boolean;
    is_active: boolean;
  };
}

// Bulk attendance payload
export interface BulkAttendancePayload {
  attendance: AttendanceEntryPayload[];
}

// Class attendance payload
export interface ClassAttendancePayload {
  attendance_date: string;
  academic_year_id: number;
  subject_id?: number | null;
  students: Array<{
    student_id: number;
    status: AttendanceStatus;
    remarks?: string;
  }>;
  remarks?: string;
}

// Query parameters for getting attendance
export interface AttendanceQueryParams {
  academic_year_id?: number;
  subject_id?: number;
  start_date?: string; // YYYY-MM-DD
  end_date?: string; // YYYY-MM-DD
  attendance_date?: string; // YYYY-MM-DD
}

// Attendance statistics response
export interface AttendanceStatistics {
  total_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  excused_days: number;
  attendance_percentage: number;
  consecutive_absent_days: number;
  last_attendance_date: string;
  first_attendance_date: string;
  best_month: string; // YYYY-MM
  worst_month: string; // YYYY-MM
}

// Attendance analytics response
export interface AttendanceAnalytics {
  student_id: number;
  student_name: string;
  enrollment_number: string;
  current_class: string;
  academic_year: {
    id: number;
    name: string;
    class_name: string;
    start_date: string;
    end_date: string;
    is_current: boolean;
    is_active: boolean;
  };
  overall_statistics: {
    total_days: number;
    present_days: number;
    absent_days: number;
    late_days?: number;
    excused_days?: number;
    attendance_percentage: number;
    consecutive_absent_days: number;
    last_attendance_date?: string;
    first_attendance_date?: string;
    best_month: string;
    worst_month: string;
  };
  subject_wise_analytics: Array<{
    subject: {
      id: number;
      name: string;
      code: string;
      max_marks?: number;
      is_active?: boolean;
    } | null;
    total_days: number;
    present_days: number;
    absent_days?: number;
    late_days?: number;
    excused_days?: number;
    attendance_percentage: number;
    trend: "improving" | "declining" | "stable";
  }>;
  monthly_breakdown: Array<{
    month: string;
    total_days: number;
    present_days: number;
    absent_days?: number;
    late_days?: number;
    excused_days?: number;
    attendance_percentage: number;
  }>;
  weekly_breakdown: Array<{
    week_start?: string;
    week_end?: string;
    week_number?: number;
    week?: string;
    total_days: number;
    present_days: number;
    absent_days?: number;
    late_days?: number;
    excused_days?: number;
    attendance_percentage: number;
  }>;
  day_of_week_breakdown: Array<{
    day_name?: string;
    day_number?: number;
    day?: string;
    total_days: number;
    present_days: number;
    absent_days?: number;
    late_days?: number;
    excused_days?: number;
    attendance_percentage: number;
  }>;
  attendance_trend: Array<{
    date: string;
    attendance_percentage: number;
    present_count: number;
    total_count: number;
  }>;
  longest_present_streak: number;
  longest_absent_streak: number;
  current_streak_type: "present" | "absent";
  current_streak_days: number;
  is_at_risk: boolean;
  risk_score: number;
  improvement_needed: boolean;
  summary: {
    total_days: number;
    attendance_percentage: number;
    present_days?: number;
    absent_days?: number;
    best_month: string;
    worst_month: string;
    current_streak?: string;
    is_at_risk: boolean;
  };
  date_range?: string | null;
}

// Teacher analytics response
export interface TeacherAttendanceAnalytics {
  teacher_id: number;
  teacher_name: string;
  total_students: number;
  academic_year: {
    id: number;
    name: string;
    class_name: string;
    start_date: string;
    end_date: string;
    is_current: boolean;
    is_active: boolean;
  };
  overall_statistics: {
    total_days: number;
    present_days: number;
    absent_days: number;
    late_days: number;
    excused_days: number;
    attendance_percentage: number;
  };
  subject_wise_aggregated: Array<{
    subject: {
      id: number;
      name: string;
      code: string;
    };
    total_days: number;
    present_days: number;
    attendance_percentage: number;
    trend: "improving" | "declining" | "stable";
  }>;
  monthly_aggregated: Array<{
    month: string;
    total_days: number;
    present_days: number;
    attendance_percentage: number;
  }>;
  weekly_aggregated: Array<{
    week: string;
    total_days: number;
    present_days: number;
    attendance_percentage: number;
  }>;
  day_of_week_aggregated: Array<{
    day: string;
    total_days: number;
    present_days: number;
    attendance_percentage: number;
  }>;
  attendance_trend: Array<{
    date: string;
    attendance_percentage: number;
    present_count: number;
    total_count: number;
  }>;
  attendance_distribution: {
    "90-100": number;
    "80-90": number;
    "75-80": number;
    "60-75": number;
    "0-60": number;
  };
  at_risk_students_count: number;
  excellent_students_count: number;
  class_wise_breakdown: Array<{
    class_name: string;
    total_students: number;
    average_attendance: number;
  }>;
  summary: {
    total_students: number;
    average_attendance: number;
    at_risk_students_count: number;
    excellent_students_count: number;
  };
}

// CSV template generation params
export interface CSVTemplateParams {
  academic_year_id: number;
  subject_id?: number;
  class_name?: string;
  attendance_date?: string; // YYYY-MM-DD
}

// Update attendance payload
export interface UpdateAttendancePayload {
  status?: AttendanceStatus;
  attendance_date?: string;
  remarks?: string;
}

/**
 * Mark attendance for a single student
 */
export const markAttendance = async (payload: AttendanceEntryPayload): Promise<AttendanceRecord> => {
  const response = await apiClient.post<AttendanceRecord>("/attendance/mark", payload);
  return response.data;
};

/**
 * Mark attendance for multiple students in bulk
 */
export const markAttendanceBulk = async (payload: BulkAttendancePayload): Promise<AttendanceRecord[]> => {
  const response = await apiClient.post<AttendanceRecord[]>("/attendance/mark-bulk", payload);
  return response.data;
};

/**
 * Mark attendance for an entire class
 */
export const markClassAttendance = async (payload: ClassAttendancePayload): Promise<AttendanceRecord[]> => {
  const response = await apiClient.post<AttendanceRecord[]>("/attendance/mark-class", payload);
  return response.data;
};

/**
 * Generate CSV template for attendance upload
 */
export const generateCSVTemplate = async (params: CSVTemplateParams): Promise<Blob> => {
  const response = await apiClient.get("/attendance/generate-csv-template", {
    params,
    responseType: "blob",
  });
  return response.data;
};

/**
 * Upload attendance from CSV file
 */
export const uploadAttendanceCSV = async (file: File): Promise<AttendanceRecord[]> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post<AttendanceRecord[]>("/attendance/upload-csv", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Update an existing attendance record
 */
export const updateAttendance = async (
  attendanceId: number,
  payload: UpdateAttendancePayload
): Promise<AttendanceRecord> => {
  const response = await apiClient.put<AttendanceRecord>(`/attendance/${attendanceId}`, payload);
  return response.data;
};

/**
 * Delete an attendance record
 */
export const deleteAttendance = async (attendanceId: number): Promise<void> => {
  await apiClient.delete(`/attendance/${attendanceId}`);
};

/**
 * Get all attendance records for a specific student
 */
export const getStudentAttendance = async (
  studentId: number,
  params?: AttendanceQueryParams
): Promise<AttendanceRecord[]> => {
  const response = await apiClient.get<AttendanceRecord[]>(`/attendance/student/${studentId}`, {
    params,
  });
  return response.data;
};

/**
 * Get attendance records for an entire class
 */
export const getClassAttendance = async (
  className: string,
  params?: AttendanceQueryParams
): Promise<AttendanceRecord[]> => {
  const response = await apiClient.get<AttendanceRecord[]>(`/attendance/class/${className}`, {
    params,
  });
  return response.data;
};

/**
 * Get attendance records for a specific date
 */
export const getDateAttendance = async (
  attendanceDate: string,
  params?: Omit<AttendanceQueryParams, "attendance_date">
): Promise<AttendanceRecord[]> => {
  const response = await apiClient.get<AttendanceRecord[]>(`/attendance/date/${attendanceDate}`, {
    params,
  });
  return response.data;
};

/**
 * Get attendance statistics for a specific student
 */
export const getStudentAttendanceStatistics = async (
  studentId: number,
  params?: AttendanceQueryParams
): Promise<AttendanceStatistics> => {
  const response = await apiClient.get<AttendanceStatistics>(`/attendance/statistics/student/${studentId}`, {
    params,
  });
  return response.data;
};

/**
 * Get comprehensive attendance analytics for a specific student
 */
export const getStudentAttendanceAnalytics = async (
  studentId: number,
  params?: AttendanceQueryParams
): Promise<AttendanceAnalytics> => {
  const response = await apiClient.get<AttendanceAnalytics>(`/attendance/analytics/student/${studentId}`, {
    params,
  });
  return response.data;
};

/**
 * Get aggregated attendance analytics for all students under the current teacher
 */
export const getTeacherAttendanceAnalytics = async (
  params?: AttendanceQueryParams
): Promise<TeacherAttendanceAnalytics> => {
  const response = await apiClient.get<TeacherAttendanceAnalytics>("/attendance/teacher/analytics", {
    params,
  });
  return response.data;
};



