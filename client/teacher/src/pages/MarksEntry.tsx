import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { listStudents, StudentSummary } from "@/services/studentService";
import { uploadMarksBulk } from "@/services/marksService";

// In a real app, these IDs should come from a subjects/exam-types API.
// For now, we use a config mapping that matches the API's expected fields.
const SUBJECTS = [
  { id: 5, code: "MATH101", label: "Mathematics" },
  { id: 6, code: "SCI101", label: "Science" },
  { id: 7, code: "ENG101", label: "English" },
  { id: 8, code: "HIST101", label: "History" },
];

const EXAM_TYPES = [
  { id: 1, code: "QUIZ", label: "Quiz" },
  { id: 2, code: "MID", label: "Mid-term Exam" },
  { id: 3, code: "FINAL", label: "Final Exam" },
];

// Assuming a single active academic year for now. You can fetch this from an API later.
const DEFAULT_ACADEMIC_YEAR_ID = 1;

interface StudentWithMarks extends StudentSummary {
  marks: string;
}

const MarksEntry = () => {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | "">("");
  const [selectedExamTypeId, setSelectedExamTypeId] = useState<number | "">("");
  const [maxMarks, setMaxMarks] = useState<string>("100");
  const [examDate, setExamDate] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [studentMarks, setStudentMarks] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const {
    data: students,
    isLoading,
    isError,
  } = useQuery<StudentSummary[]>({
    queryKey: ["marks-entry-students", selectedClass],
    queryFn: () =>
      listStudents({
        current_class: selectedClass || undefined,
        limit: 200,
      }),
    enabled: !!selectedClass,
  });

  const studentsWithMarks: StudentWithMarks[] = useMemo(() => {
    const base = students || [];
    const filtered = base.filter((s) => {
      if (!search.trim()) return true;
      const fullName = `${s.first_name} ${s.last_name}`.trim().toLowerCase();
      const term = search.toLowerCase();
      return (
        fullName.includes(term) ||
        s.email.toLowerCase().includes(term) ||
        s.enrollment_number.toLowerCase().includes(term)
      );
    });

    return filtered.map((s) => ({
      ...s,
      marks: studentMarks[s.id] ?? "",
    }));
  }, [students, studentMarks, search]);

  const handleMarksChange = (id: number, marks: string) => {
    setStudentMarks((prev) => ({
      ...prev,
      [id]: marks,
    }));
  };

  const handleSave = async () => {
    if (!selectedClass || !selectedSubjectId || !selectedExamTypeId || !maxMarks) {
      toast({
        title: "Missing information",
        description: "Please select class, subject, exam type, and enter max marks before saving.",
        variant: "destructive",
      });
      return;
    }

    const numericMaxMarks = Number(maxMarks);
    if (Number.isNaN(numericMaxMarks) || numericMaxMarks <= 0) {
      toast({
        title: "Invalid max marks",
        description: "Max marks must be a positive number.",
        variant: "destructive",
      });
      return;
    }

    const studentsToSave = studentsWithMarks.filter(
      (s) => s.marks !== "" && !Number.isNaN(Number(s.marks))
    );

    if (studentsToSave.length === 0) {
      toast({
        title: "No marks entered",
        description: "Please enter marks for at least one student.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);
      const payload = {
        marks: studentsToSave.map((s) => ({
          student_id: s.id,
          subject_id: selectedSubjectId as number,
          academic_year_id: DEFAULT_ACADEMIC_YEAR_ID,
          exam_type_id: selectedExamTypeId as number,
          marks_obtained: Number(s.marks),
          max_marks: numericMaxMarks,
          exam_date: examDate || undefined,
          remarks: undefined,
        })),
      };

      const result = await uploadMarksBulk(payload);

      toast({
        title: "Marks uploaded",
        description: `Successfully saved ${result.length} marks entries.`,
      });
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        "Failed to upload marks. Please check your inputs and try again.";
      toast({
        title: "Error saving marks",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Individual Marks Entry</h1>
        <p className="text-muted-foreground mt-1">Enter marks for individual students</p>
      </div>

      {/* Filters */}
      <div className="stat-card mb-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setStudentMarks({});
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
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Subject</label>
            <select
              value={selectedSubjectId}
              onChange={(e) =>
                setSelectedSubjectId(e.target.value ? Number(e.target.value) : "")
              }
              className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >
              <option value="">Select Subject</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Exam Type</label>
            <select
              value={selectedExamTypeId}
              onChange={(e) =>
                setSelectedExamTypeId(e.target.value ? Number(e.target.value) : "")
              }
              className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >
              <option value="">Select Exam</option>
              {EXAM_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Max Marks</label>
            <Input
              placeholder="100"
              type="number"
              value={maxMarks}
              onChange={(e) => setMaxMarks(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Exam Date</label>
            <Input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Marks Table */}
      <div className="stat-card overflow-hidden animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">Student List</h3>
          <div className="relative w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search student..."
              className="pl-10 h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {isLoading && selectedClass ? (
            <div className="p-6 text-sm text-muted-foreground">Loading students...</div>
          ) : isError ? (
            <div className="p-6 text-sm text-red-500">
              Failed to load students. Please check your connection or try a different class.
            </div>
          ) : !selectedClass ? (
            <div className="p-6 text-sm text-muted-foreground">
              Select a class to view students for marks entry.
            </div>
          ) : studentsWithMarks.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">
              No students found for the selected class or search.
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground w-16">
                    Roll
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground">
                    Student Name
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground w-40">
                    Marks
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-muted-foreground w-24">
                    Grade
                  </th>
                </tr>
              </thead>
              <tbody>
                {studentsWithMarks.map((student, index) => {
                  const marks = parseFloat(student.marks) || 0;
                  let grade = "-";
                  if (student.marks) {
                    if (marks >= 90) grade = "A+";
                    else if (marks >= 80) grade = "A";
                    else if (marks >= 70) grade = "B+";
                    else if (marks >= 60) grade = "B";
                    else if (marks >= 50) grade = "C";
                    else grade = "F";
                  }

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
                      <td className="py-4 px-4 text-foreground font-medium">
                        {student.enrollment_number}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                            <span className="text-xs font-medium text-foreground">
                              {initials || "ST"}
                            </span>
                          </div>
                          <span className="text-foreground">{fullName || "Unnamed"}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Input
                          type="number"
                          placeholder="Enter marks"
                          value={student.marks}
                          onChange={(e) => handleMarksChange(student.id, e.target.value)}
                          className="h-10 w-32"
                          min="0"
                          max={maxMarks || undefined}
                        />
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={cn(
                            "px-3 py-1 rounded-full text-sm font-medium",
                            grade === "A+" || grade === "A"
                              ? "bg-success/10 text-success"
                              : grade === "B+" || grade === "B"
                              ? "bg-primary/10 text-primary"
                              : grade === "C"
                              ? "bg-warning/10 text-warning"
                              : grade === "F"
                              ? "bg-danger/10 text-danger"
                              : "bg-secondary text-muted-foreground"
                          )}
                        >
                          {grade}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 left-64 right-0 bg-card border-t border-border/50 p-4 shadow-lg">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <p className="text-sm text-muted-foreground">
            {studentsWithMarks.filter((s) => s.marks).length} of{" "}
            {studentsWithMarks.length} students marked
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStudentMarks({})}>
              Clear Marks
            </Button>
            <Button
              variant="gradient"
              onClick={handleSave}
              className="gap-2"
              disabled={isSaving}
            >
              <Save className="w-4 h-4" />
              {isSaving ? "Saving..." : "Save Marks"}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MarksEntry;
