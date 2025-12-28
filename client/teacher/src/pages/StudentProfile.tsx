import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Edit2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  Loader2,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  User,
  GraduationCap,
  BookOpen,
  Target,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart,
} from "recharts";
import { getStudentById, StudentDetail } from "@/services/studentService";
import { getStudentMarksComprehensive, ComprehensiveMarksResponse } from "@/services/marksService";
import { getStudentAttendanceAnalytics, AttendanceAnalytics } from "@/services/attendanceService";
import { cn } from "@/lib/utils";

const StudentProfile = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get("id");

  // Fetch student details
  const {
    data: student,
    isLoading: isLoadingStudent,
    isError: isErrorStudent,
  } = useQuery<StudentDetail>({
    queryKey: ["student", studentId],
    queryFn: () => getStudentById(Number(studentId)),
    enabled: !!studentId,
  });

  // Fetch comprehensive marks
  const {
    data: marksData,
    isLoading: isLoadingMarks,
  } = useQuery<ComprehensiveMarksResponse>({
    queryKey: ["student-marks-comprehensive", studentId],
    queryFn: () => getStudentMarksComprehensive(Number(studentId)),
    enabled: !!studentId,
  });

  // Fetch attendance analytics
  const {
    data: attendanceData,
    isLoading: isLoadingAttendance,
  } = useQuery<AttendanceAnalytics>({
    queryKey: ["student-attendance-analytics", studentId],
    queryFn: () => getStudentAttendanceAnalytics(Number(studentId)),
    enabled: !!studentId,
  });

  if (!studentId) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">No student ID provided</p>
          <Button onClick={() => navigate("/students")} className="mt-4">
            Back to Students
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  if (isLoadingStudent) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (isErrorStudent || !student) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-danger">Failed to load student data</p>
          <Button onClick={() => navigate("/students")} className="mt-4">
            Back to Students
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const fullName = `${student.first_name} ${student.last_name}`.trim();
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Prepare marks data for charts
  const subjectMarksData = marksData?.subject_wise_performance?.map((subj) => ({
    subject: subj.subject?.name || "Unknown",
    marks: subj.average_percentage || 0,
    total: subj.total_marks_obtained || 0,
    max: subj.total_max_marks || 0,
  })) || [];

  // Prepare exam type performance data
  const examTypeData = marksData?.exam_type_performance?.map((exam) => ({
    name: exam.exam_type?.name || "Unknown",
    percentage: exam.average_percentage || 0,
    passed: exam.passed_exams || 0,
    failed: exam.failed_exams || 0,
  })) || [];

  // Grade distribution data
  const gradeDistributionData = marksData?.grade_distribution
    ? Object.entries(marksData.grade_distribution).map(([grade, count]) => ({
        name: grade,
        value: count,
        color:
          grade === "A" || grade === "A+"
            ? "hsl(var(--success))"
            : grade === "B" || grade === "B+"
            ? "hsl(var(--primary))"
            : grade === "C"
            ? "hsl(var(--warning))"
            : "hsl(var(--danger))",
      }))
    : [];

  // Attendance trend data (daily)
  const attendanceTrendData = attendanceData?.attendance_trend?.map((item) => {
    const date = new Date(item.date);
    return {
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      percentage: item.attendance_percentage || 0,
      present: item.present_count || 0,
      total: item.total_count || 0,
    };
  }) || [];

  // Monthly attendance breakdown
  const monthlyAttendanceData = attendanceData?.monthly_breakdown?.map((month) => ({
    month: new Date(month.month + "-01").toLocaleDateString("en-US", { month: "short" }),
    percentage: month.attendance_percentage || 0,
    present: month.present_days || 0,
    absent: month.absent_days || 0,
  })) || [];

  // Weekly attendance breakdown
  const weeklyAttendanceData = attendanceData?.weekly_breakdown?.map((week) => ({
    week: week.week_number ? `Week ${week.week_number}` : week.week || "Week",
    percentage: week.attendance_percentage || 0,
    present: week.present_days || 0,
    absent: week.absent_days || 0,
  })) || [];

  // Day of week breakdown
  const dayOfWeekData = attendanceData?.day_of_week_breakdown?.map((day) => ({
    day: day.day_name?.slice(0, 3) || day.day?.slice(0, 3) || "N/A",
    percentage: day.attendance_percentage || 0,
    present: day.present_days || 0,
    absent: day.absent_days || 0,
  })) || [];

  // Subject-wise attendance analytics
  const subjectAttendanceData = attendanceData?.subject_wise_analytics?.map((subj) => ({
    subject: subj.subject?.name || "Class Attendance",
    percentage: subj.attendance_percentage || 0,
    present: subj.present_days || 0,
    absent: subj.absent_days || 0,
    trend: subj.trend || "stable",
  })) || [];

  // Attendance pie data
  const attendancePieData = attendanceData?.overall_statistics
    ? [
        {
          name: "Present",
          value: attendanceData.overall_statistics.present_days || 0,
          color: "hsl(var(--success))",
        },
        {
          name: "Absent",
          value: attendanceData.overall_statistics.absent_days || 0,
          color: "hsl(var(--danger))",
        },
        {
          name: "Late",
          value: attendanceData.overall_statistics.late_days || 0,
          color: "hsl(var(--warning))",
        },
        {
          name: "Excused",
          value: attendanceData.overall_statistics.excused_days || 0,
          color: "hsl(var(--primary))",
        },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/students")}
            className="h-10 w-10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Student Profile</h1>
            <p className="text-muted-foreground mt-1">Complete academic and attendance overview</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => navigate(`/students/marks?id=${studentId}`)}
          >
            <Award className="w-4 h-4" />
            View Marks
          </Button>
          <Button variant="outline" className="gap-2">
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </Button>
        </div>
      </div>

      {/* Student Info Card */}
      <div className="stat-card mb-6 animate-fade-in">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg flex-shrink-0">
            <span className="text-3xl font-bold text-primary-foreground">{initials}</span>
          </div>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">{fullName}</h2>
              <p className="text-muted-foreground mb-4">
                {student.current_class || "No Class"} • {student.enrollment_number}
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-foreground">{student.email}</span>
                </div>
                {student.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">{student.phone}</span>
                  </div>
                )}
                {student.parent_name && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground">Parent: {student.parent_name}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-primary/10">
                <p className="text-xs text-muted-foreground mb-1">Average Marks</p>
                <p className="text-3xl font-bold text-primary">
                  {marksData?.aggregate_metrics?.aggregate_percentage?.toFixed(1) ||
                    student.aggregate_marks?.toFixed(1) ||
                    "0.0"}
                  %
                </p>
              </div>
              <div className="p-4 rounded-xl bg-success/10">
                <p className="text-xs text-muted-foreground mb-1">Attendance</p>
                <p className="text-3xl font-bold text-success">
                  {attendanceData?.overall_statistics?.attendance_percentage?.toFixed(1) ||
                    student.aggregate_attendance?.toFixed(1) ||
                    "0.0"}
                  %
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-warning/10">
                <p className="text-xs text-muted-foreground mb-1">Overall Grade</p>
                <p className="text-3xl font-bold text-warning">
                  {marksData?.aggregate_metrics?.overall_grade || "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-accent/10">
                <p className="text-xs text-muted-foreground mb-1">Subjects Passed</p>
                <p className="text-3xl font-bold text-accent">
                  {marksData?.aggregate_metrics?.passed_subjects || 0} /{" "}
                  {marksData?.aggregate_metrics?.total_subjects || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Marks</p>
              <p className="text-lg font-bold text-foreground">
                {marksData?.aggregate_metrics?.total_marks_obtained?.toFixed(0) || "0"} /{" "}
                {marksData?.aggregate_metrics?.total_max_marks?.toFixed(0) || "0"}
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pass Percentage</p>
              <p className="text-lg font-bold text-foreground">
                {marksData?.aggregate_metrics?.pass_percentage?.toFixed(1) || "0.0"}%
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-warning" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Present Streak</p>
              <p className="text-lg font-bold text-foreground">
                {attendanceData?.longest_present_streak || 0} days
              </p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-danger/10 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-danger" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Risk Score</p>
              <p className="text-lg font-bold text-foreground">
                {attendanceData?.risk_score?.toFixed(1) || "0.0"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Subject-wise Marks Bar Chart */}
        <div className="stat-card animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Subject-wise Performance
            </h3>
          </div>
          {isLoadingMarks ? (
            <div className="flex items-center justify-center h-[300px]">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : subjectMarksData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectMarksData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="subject"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="marks" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No marks data available
            </div>
          )}
        </div>

        {/* Attendance Trend Line Chart */}
        <div className="stat-card animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Daily Attendance Trend
            </h3>
            {attendanceData?.overall_statistics && (
              <span className="badge-success">
                {attendanceData.overall_statistics.attendance_percentage?.toFixed(1) || "0.0"}%
              </span>
            )}
          </div>
          {isLoadingAttendance ? (
            <div className="flex items-center justify-center h-[300px]">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : attendanceTrendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={attendanceTrendData}>
                <defs>
                  <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="percentage"
                  stroke="hsl(var(--success))"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorAttendance)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No attendance data available
            </div>
          )}
        </div>
      </div>

      {/* Monthly & Weekly Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Monthly Attendance */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Monthly Attendance Breakdown
          </h3>
          {monthlyAttendanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="percentage" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">
              No monthly data available
            </div>
          )}
        </div>

        {/* Weekly Attendance */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Weekly Attendance Pattern
          </h3>
          {weeklyAttendanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="week"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="percentage"
                  stroke="hsl(var(--success))"
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--success))", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">
              No weekly data available
            </div>
          )}
        </div>
      </div>

      {/* Day of Week & Attendance Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Day of Week Breakdown */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Day of Week Pattern
          </h3>
          {dayOfWeekData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dayOfWeekData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="percentage" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">
              No day-of-week data available
            </div>
          )}
        </div>

        {/* Attendance Pie Chart */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5" />
            Attendance Distribution
          </h3>
          {attendancePieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={attendancePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {attendancePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-4 flex-wrap">
                {attendancePieData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {item.name}: {item.value} days
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">
              No attendance data available
            </div>
          )}
        </div>
      </div>

      {/* Subject-wise Attendance & Exam Type Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Subject-wise Attendance */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Subject-wise Attendance
          </h3>
          {subjectAttendanceData.length > 0 ? (
            <div className="space-y-4">
              {subjectAttendanceData.map((subj, index) => (
                <div key={index} className="p-4 rounded-xl bg-secondary/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-foreground">{subj.subject}</span>
                    <div className="flex items-center gap-2">
                      {subj.trend === "improving" && (
                        <TrendingUp className="w-4 h-4 text-success" />
                      )}
                      {subj.trend === "declining" && (
                        <TrendingDown className="w-4 h-4 text-danger" />
                      )}
                      <span className="text-sm font-bold text-foreground">
                        {subj.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        subj.percentage >= 90
                          ? "bg-success"
                          : subj.percentage >= 75
                          ? "bg-primary"
                          : "bg-warning"
                      )}
                      style={{ width: `${subj.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>Present: {subj.present}</span>
                    <span>Absent: {subj.absent}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No subject attendance data available
            </div>
          )}
        </div>

        {/* Exam Type Performance */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Exam Type Performance
          </h3>
          {examTypeData.length > 0 ? (
            <div className="space-y-4">
              {examTypeData.map((exam, index) => (
                <div key={index} className="p-4 rounded-xl bg-secondary/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-foreground">{exam.name}</span>
                    <span className="text-sm font-bold text-foreground">
                      {exam.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        exam.percentage >= 90
                          ? "bg-success"
                          : exam.percentage >= 75
                          ? "bg-primary"
                          : "bg-warning"
                      )}
                      style={{ width: `${exam.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span className="text-success">Passed: {exam.passed}</span>
                    <span className="text-danger">Failed: {exam.failed}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No exam type data available
            </div>
          )}
        </div>
      </div>

      {/* Grade Distribution & Performance Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Grade Distribution */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Grade Distribution
          </h3>
          {gradeDistributionData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={gradeDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {gradeDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-4 flex-wrap">
                {gradeDistributionData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-muted-foreground">
                      Grade {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
              No grade distribution data available
            </div>
          )}
        </div>

        {/* Performance Indicators & Stats */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Performance Indicators
          </h3>
          {marksData?.performance_indicators ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-success/10">
                <p className="text-xs text-muted-foreground mb-1">Best Subject</p>
                <p className="text-lg font-bold text-success">
                  {marksData.performance_indicators.best_subject || "N/A"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-warning/10">
                <p className="text-xs text-muted-foreground mb-1">Needs Improvement</p>
                <p className="text-lg font-bold text-warning">
                  {marksData.performance_indicators.subjects_needing_improvement?.length > 0
                    ? marksData.performance_indicators.subjects_needing_improvement.join(", ")
                    : "None"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-secondary/30 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Consistent</p>
                  <p className="text-sm font-bold text-foreground">
                    {marksData.performance_indicators.consistent_performer ? (
                      <CheckCircle2 className="w-5 h-5 text-success mx-auto" />
                    ) : (
                      <XCircle className="w-5 h-5 text-muted-foreground mx-auto" />
                    )}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-secondary/30 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Improving</p>
                  <p className="text-sm font-bold text-foreground">
                    {marksData.performance_indicators.improving_trend ? (
                      <TrendingUp className="w-5 h-5 text-success mx-auto" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-muted-foreground mx-auto" />
                    )}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No performance indicators available
            </div>
          )}
        </div>
      </div>

      {/* Attendance Statistics & Streaks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Attendance Stats
          </h3>
          {attendanceData?.overall_statistics ? (
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Days</span>
                <span className="text-sm font-bold text-foreground">
                  {attendanceData.overall_statistics.total_days || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Present</span>
                <span className="text-sm font-bold text-success">
                  {attendanceData.overall_statistics.present_days || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Absent</span>
                <span className="text-sm font-bold text-danger">
                  {attendanceData.overall_statistics.absent_days || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Late</span>
                <span className="text-sm font-bold text-warning">
                  {attendanceData.overall_statistics.late_days || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Excused</span>
                <span className="text-sm font-bold text-primary">
                  {attendanceData.overall_statistics.excused_days || 0}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No data</div>
          )}
        </div>

        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Attendance Streaks
          </h3>
          {attendanceData ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-success/10">
                <p className="text-xs text-muted-foreground mb-1">Longest Present Streak</p>
                <p className="text-2xl font-bold text-success">
                  {attendanceData.longest_present_streak || 0} days
                </p>
              </div>
              <div className="p-3 rounded-xl bg-danger/10">
                <p className="text-xs text-muted-foreground mb-1">Longest Absent Streak</p>
                <p className="text-2xl font-bold text-danger">
                  {attendanceData.longest_absent_streak || 0} days
                </p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <p className="text-xs text-muted-foreground mb-1">Current Streak</p>
                <p className="text-lg font-bold text-primary">
                  {attendanceData.current_streak_days || 0} days{" "}
                  {attendanceData.current_streak_type || "N/A"}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No data</div>
          )}
        </div>

        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Risk Assessment
          </h3>
          {attendanceData ? (
            <div className="space-y-3">
              <div
                className={cn(
                  "p-3 rounded-xl text-center",
                  attendanceData.is_at_risk ? "bg-danger/10" : "bg-success/10"
                )}
              >
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <p
                  className={cn(
                    "text-lg font-bold",
                    attendanceData.is_at_risk ? "text-danger" : "text-success"
                  )}
                >
                  {attendanceData.is_at_risk ? "At Risk" : "Safe"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Risk Score</p>
                <p className="text-2xl font-bold text-foreground">
                  {attendanceData.risk_score?.toFixed(1) || "0.0"}
                </p>
              </div>
              <div
                className={cn(
                  "p-3 rounded-xl text-center",
                  attendanceData.improvement_needed ? "bg-warning/10" : "bg-success/10"
                )}
              >
                <p className="text-xs text-muted-foreground mb-1">Improvement Needed</p>
                <p
                  className={cn(
                    "text-sm font-bold",
                    attendanceData.improvement_needed ? "text-warning" : "text-success"
                  )}
                >
                  {attendanceData.improvement_needed ? "Yes" : "No"}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No data</div>
          )}
        </div>
      </div>

      {/* Completion Statistics */}
      {marksData?.completion_statistics && (
        <div className="stat-card animate-fade-in mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Exam Completion Statistics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-primary/10 text-center">
              <p className="text-xs text-muted-foreground mb-1">Exams Completed</p>
              <p className="text-2xl font-bold text-primary">
                {marksData.completion_statistics.total_exams_completed || 0} /{" "}
                {marksData.completion_statistics.total_exams_expected || 0}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-success/10 text-center">
              <p className="text-xs text-muted-foreground mb-1">Completion Rate</p>
              <p className="text-2xl font-bold text-success">
                {marksData.completion_statistics.completion_percentage?.toFixed(1) || "0.0"}%
              </p>
            </div>
            <div className="p-4 rounded-xl bg-warning/10 text-center">
              <p className="text-xs text-muted-foreground mb-1">Remaining</p>
              <p className="text-2xl font-bold text-warning">
                {(marksData.completion_statistics.total_exams_expected || 0) -
                  (marksData.completion_statistics.total_exams_completed || 0)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Academic Year & Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Academic Year
          </h3>
          {marksData?.academic_year ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Academic Year</p>
                <p className="text-lg font-bold text-foreground">
                  {marksData.academic_year.name}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Start Date</p>
                  <p className="text-sm font-medium text-foreground">
                    {new Date(marksData.academic_year.start_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">End Date</p>
                  <p className="text-sm font-medium text-foreground">
                    {new Date(marksData.academic_year.end_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ) : attendanceData?.academic_year ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Academic Year</p>
                <p className="text-lg font-bold text-foreground">
                  {attendanceData.academic_year.name}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Start Date</p>
                  <p className="text-sm font-medium text-foreground">
                    {new Date(attendanceData.academic_year.start_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">End Date</p>
                  <p className="text-sm font-medium text-foreground">
                    {new Date(attendanceData.academic_year.end_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No data</div>
          )}
        </div>

        <div className="stat-card animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Attendance Summary
          </h3>
          {attendanceData?.summary ? (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <p className="text-xs text-muted-foreground mb-1">Best Month</p>
                <p className="text-lg font-bold text-foreground">
                  {new Date(attendanceData.summary.best_month + "-01").toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <p className="text-xs text-muted-foreground mb-1">Worst Month</p>
                <p className="text-lg font-bold text-foreground">
                  {new Date(attendanceData.summary.worst_month + "-01").toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Current Streak</p>
                <p className="text-lg font-bold text-foreground">
                  {attendanceData.summary.current_streak || "N/A"}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">No data</div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;
