import apiClient from './apiClient';

export interface AcademicYear {
  id: number;
  name: string;
  class_name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  is_active: boolean;
}

export interface OverallStatistics {
  total_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  excused_days: number;
  attendance_percentage: number;
  consecutive_absent_days: number;
  last_attendance_date: string;
  first_attendance_date: string;
  best_month: string;
  worst_month: string;
}

export interface Subject {
  id: number;
  name: string;
  code: string;
  max_marks: number;
  is_active: boolean;
}

export interface SubjectWiseAnalytics {
  subject: Subject | null;
  total_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  excused_days: number;
  attendance_percentage: number;
  trend: 'improving' | 'declining' | 'stable';
}

export interface MonthlyBreakdown {
  month: string;
  total_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  excused_days: number;
  attendance_percentage: number;
}

export interface WeeklyBreakdown {
  week_start: string;
  week_end: string;
  week_number: number;
  total_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  excused_days: number;
  attendance_percentage: number;
}

export interface DayOfWeekBreakdown {
  day_name: string;
  day_number: number;
  total_days: number;
  present_days: number;
  absent_days: number;
  late_days: number;
  excused_days: number;
  attendance_percentage: number;
}

export interface AttendanceTrend {
  date: string;
  attendance_percentage: number;
  present_count: number;
  total_count: number;
}

export interface AttendanceSummary {
  total_days: number;
  attendance_percentage: number;
  present_days: number;
  absent_days: number;
  best_month: string;
  worst_month: string;
  current_streak: string;
  is_at_risk: boolean;
}

export interface AttendanceAnalytics {
  student_id: number;
  student_name: string;
  enrollment_number: string;
  current_class: string;
  academic_year: AcademicYear;
  date_range: string | null;
  overall_statistics: OverallStatistics;
  subject_wise_analytics: SubjectWiseAnalytics[];
  monthly_breakdown: MonthlyBreakdown[];
  weekly_breakdown: WeeklyBreakdown[];
  day_of_week_breakdown: DayOfWeekBreakdown[];
  attendance_trend: AttendanceTrend[];
  longest_present_streak: number;
  longest_absent_streak: number;
  current_streak_type: 'present' | 'absent';
  current_streak_days: number;
  is_at_risk: boolean;
  risk_score: number;
  improvement_needed: boolean;
  summary: AttendanceSummary;
}

export const attendanceService = {
  // Get attendance analytics
  getMyAnalytics: async (): Promise<AttendanceAnalytics> => {
    const response = await apiClient.get<AttendanceAnalytics>('/attendance/my-analytics');
    return response.data;
  },
};

