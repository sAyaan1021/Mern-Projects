import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Filter,
  UserPlus,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  GraduationCap,
  Award,
  Loader2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/services/apiService";
import { getStudentById, StudentDetail } from "@/services/studentService";

interface ApiStudent {
  id: number;
  enrollment_number: string;
  first_name: string;
  last_name: string;
  email: string;
  current_class: string;
  aggregate_attendance: number;
  aggregate_marks: number;
  is_active: boolean;
  teacher_id: number;
  class_teacher_id: number;
  institute_id: number;
}

const StudentList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["students"],
    queryFn: async () => {
      const response = await apiClient.get<ApiStudent[]>("/students/", {
        params: {
          limit: 100,
        },
      });
      return response.data;
    },
  });

  const students = data || [];

  // Fetch selected student details
  const {
    data: studentDetails,
    isLoading: isLoadingDetails,
    isError: isErrorDetails,
  } = useQuery<StudentDetail>({
    queryKey: ["student-details", selectedStudentId],
    queryFn: () => getStudentById(selectedStudentId!),
    enabled: !!selectedStudentId && isModalOpen,
  });

  const handleStudentClick = (studentId: number) => {
    setSelectedStudentId(studentId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedStudentId(null);
  };

  const filteredStudents = useMemo(() => {
    return students
      .filter((student) => {
        const fullName = `${student.first_name} ${student.last_name}`.trim();
        const matchesSearch =
          fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          student.enrollment_number.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesClass = selectedClass === "all" || student.current_class === selectedClass;
        return matchesSearch && matchesClass;
      })
      .sort((a, b) => a.enrollment_number.localeCompare(b.enrollment_number));
  }, [students, searchQuery, selectedClass]);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Students</h1>
          <p className="text-muted-foreground mt-1">Manage and view all students</p>
        </div>
        <Link to="/students/add">
          <Button variant="gradient" className="gap-2">
            <UserPlus className="w-4 h-4" />
            Add Student
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="stat-card mb-6 animate-fade-in">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >
              <option value="all">All Classes</option>
              <option value="10A">Class 10A</option>
              <option value="10B">Class 10B</option>
              <option value="9A">Class 9A</option>
              <option value="9B">Class 9B</option>
            </select>
            <Button variant="outline" size="icon" className="h-12 w-12">
              <Filter className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="stat-card overflow-hidden animate-fade-in">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Loading students...</div>
          ) : isError ? (
            <div className="p-8 text-center text-red-500 text-sm">
              Failed to load students. Please try again.
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              No students found for the selected filters.
            </div>
          ) : (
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
                    .toUpperCase();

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
                        <div
                          className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => handleStudentClick(student.id)}
                        >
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
                        {student.aggregate_marks != null ? `${student.aggregate_marks.toFixed(1)}%` : "-"}
                      </td>
                      <td className="py-4 px-4">
                        <span className={student.is_active ? "badge-success" : "badge-danger"}>
                          {student.is_active ? "active" : "inactive"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9"
                            onClick={() => handleStudentClick(student.id)}
                          >
                            <Eye className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Link to={`/students/profile?id=${student.id}`}>
                            <Button variant="ghost" size="icon" className="h-9 w-9">
                              <User className="w-4 h-4 text-muted-foreground" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon" className="h-9 w-9">
                            <Edit2 className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-9 w-9">
                            <Trash2 className="w-4 h-4 text-danger" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-4 border-t border-border/50">
          <p className="text-sm text-muted-foreground">
            Showing {filteredStudents.length} of {students.length} students
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1">
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            <Button variant="outline" size="sm" className="gap-1">
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Student Details Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
          </DialogHeader>
          {isLoadingDetails ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : isErrorDetails ? (
            <div className="text-center py-12 text-danger">
              Failed to load student details. Please try again.
            </div>
          ) : studentDetails ? (
            <div className="space-y-6 mt-4">
              {/* Header Section */}
              <div className="flex items-start gap-6 pb-6 border-b border-border/50">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg flex-shrink-0">
                  <span className="text-3xl font-bold text-primary-foreground">
                    {`${studentDetails.first_name?.[0] || ""}${studentDetails.last_name?.[0] || ""}`.toUpperCase() || "ST"}
                  </span>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    {`${studentDetails.first_name} ${studentDetails.last_name}`.trim()}
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    {studentDetails.current_class || "No Class"} • Enrollment: {studentDetails.enrollment_number}
                  </p>
                  <div className="flex items-center gap-4">
                    <span
                      className={cn(
                        "px-3 py-1 rounded-full text-sm font-medium",
                        studentDetails.is_active
                          ? "bg-success/10 text-success"
                          : "bg-danger/10 text-danger"
                      )}
                    >
                      {studentDetails.is_active ? "Active" : "Inactive"}
                    </span>
                    {studentDetails.aggregate_marks > 0 && (
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary">
                        {studentDetails.aggregate_marks.toFixed(1)}% Average
                      </span>
                    )}
                    {studentDetails.aggregate_attendance > 0 && (
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-success/10 text-success">
                        {studentDetails.aggregate_attendance.toFixed(1)}% Attendance
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Personal Information
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Email</p>
                        <p className="text-sm font-medium text-foreground">{studentDetails.email}</p>
                      </div>
                    </div>
                    {studentDetails.phone && (
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Phone</p>
                          <p className="text-sm font-medium text-foreground">{studentDetails.phone}</p>
                        </div>
                      </div>
                    )}
                    {studentDetails.date_of_birth && (
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Date of Birth</p>
                          <p className="text-sm font-medium text-foreground">
                            {new Date(studentDetails.date_of_birth).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    )}
                    {studentDetails.gender && (
                      <div className="flex items-center gap-3">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Gender</p>
                          <p className="text-sm font-medium text-foreground">{studentDetails.gender}</p>
                        </div>
                      </div>
                    )}
                    {studentDetails.blood_group && (
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 text-muted-foreground">🩸</div>
                        <div>
                          <p className="text-xs text-muted-foreground">Blood Group</p>
                          <p className="text-sm font-medium text-foreground">{studentDetails.blood_group}</p>
                        </div>
                      </div>
                    )}
                    {studentDetails.address && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground mt-1" />
                        <div>
                          <p className="text-xs text-muted-foreground">Address</p>
                          <p className="text-sm font-medium text-foreground">{studentDetails.address}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <GraduationCap className="w-5 h-5" />
                    Academic Information
                  </h3>
                  <div className="space-y-3">
                    {studentDetails.admission_date && (
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Admission Date</p>
                          <p className="text-sm font-medium text-foreground">
                            {new Date(studentDetails.admission_date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <GraduationCap className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Current Class</p>
                        <p className="text-sm font-medium text-foreground">
                          {studentDetails.current_class || "Not Assigned"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Award className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Total Subjects</p>
                        <p className="text-sm font-medium text-foreground">
                          {studentDetails.total_subjects || 0}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Award className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Passed Subjects</p>
                        <p className="text-sm font-medium text-foreground">
                          {studentDetails.passed_subjects || 0}
                        </p>
                      </div>
                    </div>
                    {studentDetails.aadhar_number && (
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 text-muted-foreground">🆔</div>
                        <div>
                          <p className="text-xs text-muted-foreground">Aadhar Number</p>
                          <p className="text-sm font-medium text-foreground">
                            {studentDetails.aadhar_number}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Parent Information */}
              {(studentDetails.parent_name ||
                studentDetails.parent_phone ||
                studentDetails.parent_email) && (
                <div className="space-y-4 pt-4 border-t border-border/50">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Parent/Guardian Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {studentDetails.parent_name && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Parent Name</p>
                        <p className="text-sm font-medium text-foreground">{studentDetails.parent_name}</p>
                      </div>
                    )}
                    {studentDetails.parent_phone && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Parent Phone</p>
                        <p className="text-sm font-medium text-foreground">{studentDetails.parent_phone}</p>
                      </div>
                    )}
                    {studentDetails.parent_email && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Parent Email</p>
                        <p className="text-sm font-medium text-foreground">{studentDetails.parent_email}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Performance Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border/50">
                <div className="p-4 rounded-xl bg-primary/10 text-center">
                  <p className="text-2xl font-bold text-primary">
                    {studentDetails.aggregate_marks.toFixed(1)}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Average Marks</p>
                </div>
                <div className="p-4 rounded-xl bg-success/10 text-center">
                  <p className="text-2xl font-bold text-success">
                    {studentDetails.aggregate_attendance.toFixed(1)}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Attendance</p>
                </div>
                <div className="p-4 rounded-xl bg-primary/10 text-center">
                  <p className="text-2xl font-bold text-primary">
                    {studentDetails.total_subjects || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Total Subjects</p>
                </div>
                <div className="p-4 rounded-xl bg-success/10 text-center">
                  <p className="text-2xl font-bold text-success">
                    {studentDetails.passed_subjects || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Passed Subjects</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
                <Button variant="outline" onClick={handleCloseModal}>
                  Close
                </Button>
                <Link to={`/students/profile?id=${studentDetails.id}`}>
                  <Button variant="gradient">View Full Profile</Button>
                </Link>
                <Link to={`/students/marks?id=${studentDetails.id}`}>
                  <Button variant="outline">View Marks</Button>
                </Link>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default StudentList;
