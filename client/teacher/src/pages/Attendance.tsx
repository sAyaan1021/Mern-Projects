import { useState, useMemo, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, Download, Calendar, Check, X, Upload, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listStudents, StudentSummary } from "@/services/studentService";
import {
  markClassAttendance,
  getDateAttendance,
  getClassAttendance,
  generateCSVTemplate,
  uploadAttendanceCSV,
  getStudentAttendanceStatistics,
  AttendanceStatus,
  AttendanceRecord,
} from "@/services/attendanceService";

// Default academic year ID (should be fetched from API in production)
const DEFAULT_ACADEMIC_YEAR_ID = 1;

interface StudentWithAttendance extends StudentSummary {
  attendanceStatus?: AttendanceStatus | null;
  attendanceId?: number | null;
  remarks?: string;
}

const Attendance = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedClass, setSelectedClass] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [studentAttendance, setStudentAttendance] = useState<Record<number, AttendanceStatus>>({});
  const [studentRemarks, setStudentRemarks] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Fetch students for selected class
  const {
    data: students,
    isLoading: isLoadingStudents,
    isError: isErrorStudents,
  } = useQuery<StudentSummary[]>({
    queryKey: ["attendance-students", selectedClass],
    queryFn: () =>
      listStudents({
        current_class: selectedClass || undefined,
        is_active: true,
        limit: 200,
      }),
    enabled: !!selectedClass,
  });

  // Fetch existing attendance for the selected date and class
  const {
    data: existingAttendance,
    isLoading: isLoadingAttendance,
  } = useQuery<AttendanceRecord[]>({
    queryKey: ["attendance-date", attendanceDate, selectedClass, subjectId],
    queryFn: () =>
      getDateAttendance(attendanceDate, {
        academic_year_id: DEFAULT_ACADEMIC_YEAR_ID,
        subject_id: subjectId || undefined,
      }),
    enabled: !!attendanceDate && !!selectedClass,
    select: (data) => {
      // Filter by class if needed
      if (!selectedClass) return data;
      return data.filter((record) => {
        // We'll need to check student's class - for now return all
        return true;
      });
    },
  });

  // Merge students with existing attendance
  const studentsWithAttendance: StudentWithAttendance[] = useMemo(() => {
    if (!students) return [];

    const attendanceMap = new Map<number, AttendanceRecord>();
    existingAttendance?.forEach((record) => {
      attendanceMap.set(record.student_id, record);
    });

    return students.map((student) => {
      const attendance = attendanceMap.get(student.id);
      return {
        ...student,
        attendanceStatus: attendance
          ? (attendance.status as AttendanceStatus)
          : studentAttendance[student.id] || null,
        attendanceId: attendance?.id || null,
        remarks: attendance?.remarks || studentRemarks[student.id] || "",
      };
    });
  }, [students, existingAttendance, studentAttendance, studentRemarks]);

  // Fetch class attendance for calendar view
  const {
    data: classAttendanceData,
  } = useQuery<AttendanceRecord[]>({
    queryKey: ["attendance-class", selectedClass, attendanceDate],
    queryFn: () =>
      getClassAttendance(selectedClass, {
        academic_year_id: DEFAULT_ACADEMIC_YEAR_ID,
        attendance_date: attendanceDate,
      }),
    enabled: !!selectedClass && !!attendanceDate,
  });

  // Calculate calendar data for current month
  const calendarData = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: Array<{ day: number; status: "present" | "absent" | "late" | "excused" | "weekend" | null }> = [];

    // Empty cells for alignment
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({ day: 0, status: null });
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayOfWeek = new Date(year, month, day).getDay();

      if (dayOfWeek === 0 || dayOfWeek === 6) {
        days.push({ day, status: "weekend" });
      } else {
        // Check if we have attendance data for this date
        const hasAttendance = classAttendanceData?.some((record) => {
          const recordDate = new Date(record.attendance_date);
          return recordDate.toISOString().split("T")[0] === dateStr;
        });

        if (hasAttendance && classAttendanceData) {
          // Calculate present percentage for this day
          const dayRecords = classAttendanceData.filter((record) => {
            const recordDate = new Date(record.attendance_date);
            return recordDate.toISOString().split("T")[0] === dateStr;
          });

          const presentCount = dayRecords.filter((r) => r.is_present).length;
          const totalCount = dayRecords.length;
          const presentPercentage = totalCount > 0 ? (presentCount / totalCount) * 100 : 0;

          // Determine status based on percentage
          if (presentPercentage >= 80) {
            days.push({ day, status: "present" });
          } else if (presentPercentage >= 50) {
            days.push({ day, status: "late" });
          } else {
            days.push({ day, status: "absent" });
          }
        } else {
          days.push({ day, status: null });
        }
      }
    }

    return days;
  }, [classAttendanceData]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = studentsWithAttendance.length;
    const present = studentsWithAttendance.filter((s) => s.attendanceStatus === "Present").length;
    const absent = studentsWithAttendance.filter((s) => s.attendanceStatus === "Absent").length;
    const late = studentsWithAttendance.filter((s) => s.attendanceStatus === "Late").length;
    const excused = studentsWithAttendance.filter((s) => s.attendanceStatus === "Excused").length;
    const attendancePercentage =
      total > 0 ? ((present + late + excused) / total) * 100 : 0;

    return {
      total,
      present,
      absent,
      late,
      excused,
      attendancePercentage: Math.round(attendancePercentage * 10) / 10,
    };
  }, [studentsWithAttendance]);

  // Toggle attendance status
  const toggleAttendance = (studentId: number, currentStatus: AttendanceStatus | null) => {
    setStudentAttendance((prev) => {
      const newStatus = { ...prev };
      if (currentStatus === "Present") {
        newStatus[studentId] = "Absent";
      } else if (currentStatus === "Absent") {
        newStatus[studentId] = "Late";
      } else if (currentStatus === "Late") {
        newStatus[studentId] = "Excused";
      } else if (currentStatus === "Excused") {
        delete newStatus[studentId];
      } else {
        newStatus[studentId] = "Present";
      }
      return newStatus;
    });
  };

  // Save attendance mutation
  const saveAttendanceMutation = useMutation({
    mutationFn: async () => {
      if (!selectedClass || !attendanceDate) {
        throw new Error("Please select class and date");
      }

      const studentsToMark = studentsWithAttendance.filter((s) => s.attendanceStatus);

      if (studentsToMark.length === 0) {
        throw new Error("Please mark attendance for at least one student");
      }

      const payload = {
        attendance_date: attendanceDate,
        academic_year_id: DEFAULT_ACADEMIC_YEAR_ID,
        subject_id: subjectId,
        students: studentsToMark.map((student) => ({
          student_id: student.id,
          status: student.attendanceStatus!,
          remarks: studentRemarks[student.id] || undefined,
        })),
      };

      return markClassAttendance(payload);
    },
    onSuccess: (data) => {
      toast({
        title: "Attendance Saved",
        description: `Successfully saved attendance for ${data.length} students.`,
      });
      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ["attendance-date"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-class"] });
      // Clear local state
      setStudentAttendance({});
      setStudentRemarks({});
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.detail || error?.message || "Failed to save attendance. Please try again.";
      toast({
        title: "Error Saving Attendance",
        description: message,
        variant: "destructive",
      });
    },
  });

  // Handle save
  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveAttendanceMutation.mutateAsync();
    } finally {
      setIsSaving(false);
    }
  };

  // Download CSV template
  const handleDownloadTemplate = async () => {
    if (!selectedClass) {
      toast({
        title: "Select Class First",
        description: "Please select a class before downloading the template.",
        variant: "destructive",
      });
      return;
    }

    try {
      const blob = await generateCSVTemplate({
        academic_year_id: DEFAULT_ACADEMIC_YEAR_ID,
        class_name: selectedClass,
        attendance_date: attendanceDate,
        subject_id: subjectId || undefined,
      });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendance_template_${selectedClass}_${attendanceDate}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Template Downloaded",
        description: "CSV template has been downloaded successfully.",
      });
    } catch (error: any) {
      const message =
        error?.response?.data?.detail || error?.message || "Failed to download template.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    }
  };

  // Handle CSV upload
  const handleCSVUpload = async (file: File) => {
    try {
      setIsSaving(true);
      const result = await uploadAttendanceCSV(file);

      toast({
        title: "Upload Successful",
        description: `Successfully uploaded attendance for ${result.length} students.`,
      });

      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ["attendance-date"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-class"] });
      
      // Reset file input
      const fileInput = document.getElementById("csv-upload") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (error: any) {
      const message =
        error?.response?.data?.detail || error?.message || "Failed to upload CSV file.";
      toast({
        title: "Upload Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Get status color and icon
  const getStatusConfig = (status: AttendanceStatus | null) => {
    switch (status) {
      case "Present":
        return {
          bg: "bg-success/5 border-success/20",
          button: "bg-success text-success-foreground hover:bg-success/90",
          icon: Check,
          label: "Present",
        };
      case "Absent":
        return {
          bg: "bg-danger/5 border-danger/20",
          button: "bg-danger text-danger-foreground hover:bg-danger/90",
          icon: X,
          label: "Absent",
        };
      case "Late":
        return {
          bg: "bg-warning/5 border-warning/20",
          button: "bg-warning text-warning-foreground hover:bg-warning/90",
          icon: Clock,
          label: "Late",
        };
      case "Excused":
        return {
          bg: "bg-accent/5 border-accent/20",
          button: "bg-accent text-accent-foreground hover:bg-accent/90",
          icon: AlertCircle,
          label: "Excused",
        };
      default:
        return {
          bg: "bg-secondary/5 border-border/20",
          button: "bg-secondary text-secondary-foreground hover:bg-secondary/90",
          icon: X,
          label: "Not Marked",
        };
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Attendance</h1>
          <p className="text-muted-foreground mt-1">Mark and track student attendance</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button variant="outline" className="gap-2" onClick={handleDownloadTemplate}>
            <Download className="w-4 h-4" />
            Download Template
          </Button>
          <Button variant="outline" className="gap-2" onClick={() => document.getElementById("csv-upload")?.click()}>
            <Upload className="w-4 h-4" />
            Upload CSV
          </Button>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setCsvFile(file);
                handleCSVUpload(file);
              }
            }}
          />
          <Button variant="gradient" onClick={handleSave} className="gap-2" disabled={isSaving}>
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save Attendance"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters */}
          <div className="stat-card animate-fade-in">
            <div className="flex flex-wrap gap-4">
              <div className="space-y-2 flex-1 min-w-[200px]">
                <label className="text-sm font-medium text-foreground">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setStudentAttendance({});
                    setStudentRemarks({});
                  }}
                  className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                >
                  <option value="">Select Class</option>
                  <option value="10th">Class 10th</option>
                  <option value="9th">Class 9th</option>
                  <option value="8th">Class 8th</option>
                  <option value="7th">Class 7th</option>
                </select>
              </div>
              <div className="space-y-2 flex-1 min-w-[200px]">
                <label className="text-sm font-medium text-foreground">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => {
                      setAttendanceDate(e.target.value);
                      setStudentAttendance({});
                      setStudentRemarks({});
                    }}
                    className="w-full h-12 px-4 pl-12 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2 flex-1 min-w-[200px]">
                <label className="text-sm font-medium text-foreground">Subject (Optional)</label>
                <select
                  value={subjectId || ""}
                  onChange={(e) => setSubjectId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                >
                  <option value="">Class-level Attendance</option>
                  <option value="5">Mathematics</option>
                  <option value="6">Science</option>
                  <option value="7">English</option>
                  <option value="8">History</option>
                </select>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-4 animate-fade-in">
            <div className="stat-card !p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Students</p>
            </div>
            <div className="stat-card !p-4 text-center">
              <p className="text-2xl font-bold text-success">{stats.present}</p>
              <p className="text-sm text-muted-foreground">Present</p>
            </div>
            <div className="stat-card !p-4 text-center">
              <p className="text-2xl font-bold text-danger">{stats.absent}</p>
              <p className="text-sm text-muted-foreground">Absent</p>
            </div>
          </div>

          {/* Student List */}
          <div className="stat-card animate-fade-in">
            <h3 className="text-lg font-semibold text-foreground mb-4">Mark Attendance</h3>
            {!selectedClass ? (
              <div className="p-6 text-center text-muted-foreground">
                Please select a class to view students
              </div>
            ) : isLoadingStudents ? (
              <div className="p-6 text-center text-muted-foreground">Loading students...</div>
            ) : isErrorStudents ? (
              <div className="p-6 text-center text-danger">Failed to load students. Please try again.</div>
            ) : studentsWithAttendance.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">No students found for this class.</div>
            ) : (
              <div className="space-y-3">
                {studentsWithAttendance.map((student, index) => {
                  const status = student.attendanceStatus;
                  const config = getStatusConfig(status);
                  const Icon = config.icon;
                  const fullName = `${student.first_name} ${student.last_name}`.trim();
                  const initials = fullName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase();

                  return (
                    <div
                      key={student.id}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-xl transition-all duration-200 animate-slide-in border",
                        config.bg
                      )}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                          <span className="text-sm font-medium text-foreground">{initials || "ST"}</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-foreground">{fullName || "Unnamed Student"}</p>
                          <p className="text-sm text-muted-foreground">
                            Roll: {student.enrollment_number} • {student.email}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleAttendance(student.id, status)}
                        className={cn(
                          "flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-200",
                          config.button
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {config.label}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Monthly Calendar */}
        <div className="lg:col-span-1">
          <div className="stat-card animate-fade-in sticky top-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">Monthly Overview</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </p>

            <div className="grid grid-cols-7 gap-2 mb-4">
              {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarData.map((day, index) => (
                <div
                  key={index}
                  className={cn(
                    "aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-colors",
                    day.status === "present" && "bg-success/20 text-success",
                    day.status === "absent" && "bg-danger/20 text-danger",
                    day.status === "late" && "bg-warning/20 text-warning",
                    day.status === "excused" && "bg-accent/20 text-accent",
                    day.status === "weekend" && "bg-secondary text-muted-foreground",
                    !day.status && day.day !== 0 && "bg-secondary/50 text-muted-foreground",
                    day.day === 0 && "bg-transparent"
                  )}
                >
                  {day.day !== 0 && day.day}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="mt-6 pt-4 border-t border-border/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-success/20" />
                <span className="text-sm text-muted-foreground">Present</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-danger/20" />
                <span className="text-sm text-muted-foreground">Absent</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-warning/20" />
                <span className="text-sm text-muted-foreground">Late</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-secondary" />
                <span className="text-sm text-muted-foreground">Weekend</span>
              </div>
            </div>

            {/* Stats */}
            <div className="mt-6 pt-4 border-t border-border/50">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Attendance Rate</span>
                <span className="font-semibold text-success">{stats.attendancePercentage}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-success to-success/70 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(stats.attendancePercentage, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Attendance;
