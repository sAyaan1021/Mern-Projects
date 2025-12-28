import apiClient from './apiClient';

export interface MarksEntry {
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
  exam_date?: string;
  remarks?: string;
  subject?: {
    id: number;
    name: string;
    code: string;
    max_marks: number;
  };
  academic_year?: {
    id: number;
    name: string;
    class_name: string;
  };
  exam_type?: {
    id: number;
    name: string;
    code: string;
  };
}

export interface MarksBySubject {
  subject: {
    id: number;
    name: string;
    code: string;
    max_marks: number;
  };
  marks: MarksEntry[];
  subject_total: number;
  subject_max: number;
  subject_percentage: number;
}

export interface AcademicReport {
  student_id: number;
  student_name: string;
  enrollment_number: string;
  current_class: string;
  academic_year: {
    id: number;
    name: string;
    class_name: string;
  };
  subjects: Array<{
    subject: {
      id: number;
      name: string;
      code: string;
    };
    marks_by_exam: MarksEntry[];
    total_marks: number;
    max_marks: number;
    percentage: number;
    grade: string;
  }>;
  aggregate: {
    total_marks_obtained: number;
    total_max_marks: number;
    aggregate_percentage: number;
    overall_grade: string;
    total_subjects: number;
    passed_subjects: number;
    pass_percentage: number;
  };
}

// Comprehensive Marks Report Interfaces
export interface ExamTypeBreakdown {
  exam_type_id: number;
  exam_type_name: string;
  exam_type_code: string;
  marks_obtained: number;
  max_marks: number;
  percentage: number;
  grade: string;
  is_pass: boolean;
  exam_date: string;
}

export interface ComprehensiveSubject {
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
  exam_type_breakdown: ExamTypeBreakdown[];
  exam_count: number;
  passed_exams: number;
  failed_exams: number;
  best_exam_percentage: number;
  worst_exam_percentage: number;
  best_exam_type: string;
  worst_exam_type: string;
  all_marks: MarksEntry[];
}

export interface ExamTypePerformance {
  exam_type: {
    id: number;
    name: string;
    code: string;
    weightage: number;
    max_marks: number;
    is_active: boolean;
  };
  total_marks_obtained: number;
  total_max_marks: number;
  average_percentage: number;
  exam_count: number;
  passed_exams: number;
  failed_exams: number;
  best_subject: string;
  worst_subject: string;
}

export interface ExamTypeWiseMarks {
  exam_type: {
    id: number;
    name: string;
    code: string;
    weightage: number;
    max_marks: number;
    is_active: boolean;
  };
  subject_marks: Array<{
    subject_id: number;
    subject_name: string;
    subject_code: string;
    marks_obtained: number;
    max_marks: number;
    percentage: number;
    grade: string;
    is_pass: boolean;
    exam_date: string | null;
    marks_entry_id: number | null;
  }>;
  total_marks_obtained: number;
  total_max_marks: number;
  average_percentage: number;
  subjects_count: number;
  passed_subjects: number;
  failed_subjects: number;
}

export interface GradeDistribution {
  a_plus_count: number;
  a_count: number;
  b_plus_count: number;
  b_count: number;
  c_count: number;
  d_count: number;
  f_count: number;
  total_subjects: number;
}

export interface PerformanceIndicators {
  best_subject: string;
  best_subject_percentage: number;
  worst_subject: string;
  worst_subject_percentage: number;
  most_improved_subject: string | null;
  needs_improvement_subjects: string[];
  excellent_subjects: string[];
  good_subjects: string[];
  average_subjects: string[];
  failing_subjects: string[];
}

export interface AggregateMetrics {
  total_marks_obtained: number;
  total_max_marks: number;
  aggregate_percentage: number;
  overall_grade: string;
  total_subjects: number;
  passed_subjects: number;
  failed_subjects: number;
  pass_percentage: number;
  total_exams: number;
  passed_exams: number;
  failed_exams: number;
  exam_pass_percentage: number;
  grade_distribution: GradeDistribution;
  performance_indicators: PerformanceIndicators;
}

export interface ComprehensiveMarksReport {
  student_id: number;
  student_name: string;
  enrollment_number: string;
  current_class: string;
  roll_number: string;
  academic_year: {
    id: number;
    name: string;
    class_name: string;
    start_date: string;
    end_date: string;
    is_current: boolean;
    is_active: boolean;
  };
  subjects: ComprehensiveSubject[];
  exam_type_performance: ExamTypePerformance[];
  exam_type_wise_marks: ExamTypeWiseMarks[];
  aggregate_metrics: AggregateMetrics;
  total_exam_entries: number;
  subjects_with_marks: number;
  subjects_without_marks: number;
  completion_percentage: number;
  last_updated: string;
}

export const marksService = {
  // Get own marks (Student)
  getMyMarks: async (params?: {
    academic_year_id?: number;
    subject_id?: number;
    exam_type_id?: number;
  }): Promise<MarksEntry[]> => {
    const response = await apiClient.get<MarksEntry[]>('/marks/my-marks', { params });
    return response.data;
  },

  // Get own marks grouped by subject
  getMyMarksBySubject: async (academic_year_id?: number): Promise<MarksBySubject[]> => {
    const response = await apiClient.get<MarksBySubject[]>('/marks/my-marks/by-subject', {
      params: academic_year_id ? { academic_year_id } : {},
    });
    return response.data;
  },

  // Get complete academic report
  getAcademicReport: async (academic_year_id?: number): Promise<AcademicReport> => {
    const response = await apiClient.get<AcademicReport>('/marks/my-marks/academic-report', {
      params: academic_year_id ? { academic_year_id } : {},
    });
    return response.data;
  },

  // Get comprehensive marks report
  getComprehensiveReport: async (academic_year_id?: number): Promise<ComprehensiveMarksReport> => {
    const response = await apiClient.get<ComprehensiveMarksReport>('/marks/my-marks/comprehensive', {
      params: academic_year_id ? { academic_year_id } : {},
    });
    console.log('response', response.data);
    return response.data;
  },
};

