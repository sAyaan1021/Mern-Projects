import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, Users, Search, Eye } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getStudentsByClassTeacher } from "@/services/studentService";
import { listInstituteTeachers, TeacherSummary } from "@/services/teacherService";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const StudentsByTeacher = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const teacherIdParam = searchParams.get("teacher_id");
  const [selectedTeacherId, setSelectedTeacherId] = useState<number | null>(
    teacherIdParam ? Number(teacherIdParam) : null
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch teachers
  const { data: teachers, isLoading: isLoadingTeachers } = useQuery<TeacherSummary[]>({
    queryKey: ["teachers", "institute"],
    queryFn: () => listInstituteTeachers({ is_active: true }),
  });

  // Fetch students by teacher
  const {
    data: students,
    isLoading: isLoadingStudents,
    isError: isErrorStudents,
  } = useQuery({
    queryKey: ["students-by-teacher", selectedTeacherId],
    queryFn: () => getStudentsByClassTeacher(selectedTeacherId!, { limit: 200 }),
    enabled: !!selectedTeacherId,
  });

  const filteredStudents = students?.filter((student) => {
    if (!searchQuery.trim()) return true;
    const fullName = `${student.first_name} ${student.last_name}`.trim().toLowerCase();
    const term = searchQuery.toLowerCase();
    return (
      fullName.includes(term) ||
      student.email.toLowerCase().includes(term) ||
      student.enrollment_number.toLowerCase().includes(term)
    );
  }) || [];

  const handleTeacherChange = (teacherId: number) => {
    setSelectedTeacherId(teacherId);
    setSearchParams({ teacher_id: teacherId.toString() });
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="h-10 w-10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Students by Class Teacher</h1>
            <p className="text-muted-foreground mt-1">View all students assigned to a class teacher</p>
          </div>
        </div>
      </div>

      {/* Teacher Selection */}
      <div className="stat-card mb-6 animate-fade-in">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Select Class Teacher</label>
            {isLoadingTeachers ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading teachers...
              </div>
            ) : (
              <select
                value={selectedTeacherId || ""}
                onChange={(e) => handleTeacherChange(Number(e.target.value))}
                className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              >
                <option value="">Select a teacher...</option>
                {teachers?.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.first_name} {teacher.last_name} ({teacher.email})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Students List */}
      {selectedTeacherId ? (
        <>
          {/* Search */}
          <div className="stat-card mb-6 animate-fade-in">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12"
              />
            </div>
          </div>

          {/* Students Table */}
          <div className="stat-card overflow-hidden animate-fade-in">
            {isLoadingStudents ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : isErrorStudents ? (
              <div className="text-center py-12 text-danger">
                Failed to load students. Please try again.
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {searchQuery ? "No students found matching your search." : "No students assigned to this teacher."}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground">Student</th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground">Class</th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground">Enrollment No</th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground">Aggregate %</th>
                        <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground">Status</th>
                        <th className="text-right py-4 px-4 text-sm font-semibold text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student, index) => {
                        const fullName = `${student.first_name} ${student.last_name}`.trim();
                        const initials = fullName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2);

                        return (
                          <tr
                            key={student.id}
                            className={cn(
                              "table-row animate-slide-in",
                              index % 2 === 0 ? "bg-secondary/20" : ""
                            )}
                            style={{ animationDelay: `${index * 30}ms` }}
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                  <span className="text-sm font-medium text-foreground">
                                    {initials || "ST"}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-medium text-foreground">{fullName || "Unnamed"}</p>
                                  <p className="text-sm text-muted-foreground">{student.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className="badge-primary">{student.current_class || "-"}</span>
                            </td>
                            <td className="py-4 px-4 text-foreground">{student.enrollment_number}</td>
                            <td className="py-4 px-4 text-muted-foreground">
                              {student.aggregate_marks != null
                                ? `${student.aggregate_marks.toFixed(1)}%`
                                : "-"}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={student.is_active ? "badge-success" : "badge-danger"}
                              >
                                {student.is_active ? "active" : "inactive"}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center justify-end gap-2">
                                <Link to={`/students/profile?id=${student.id}`}>
                                  <Button variant="ghost" size="icon" className="h-9 w-9">
                                    <Eye className="w-4 h-4 text-muted-foreground" />
                                  </Button>
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Summary */}
                <div className="flex items-center justify-between px-4 py-4 border-t border-border/50">
                  <p className="text-sm text-muted-foreground">
                    Showing {filteredStudents.length} of {students?.length || 0} students
                  </p>
                </div>
              </>
            )}
          </div>
        </>
      ) : (
        <div className="stat-card text-center py-12 animate-fade-in">
          <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Please select a class teacher to view their students</p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentsByTeacher;

