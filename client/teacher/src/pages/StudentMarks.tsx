import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Loader2, Award, TrendingUp, TrendingDown, Minus, Edit2, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getStudentMarks, getStudentMarksComprehensive, MarksRecordWithDetails, updateMarks, deleteMarks, UpdateMarksPayload } from "@/services/marksService";
import { getStudentById } from "@/services/studentService";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const StudentMarks = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get("id");
  const academicYearId = searchParams.get("academic_year_id");
  
  // Edit marks state
  const [editingMark, setEditingMark] = useState<MarksRecordWithDetails | null>(null);
  const [editFormData, setEditFormData] = useState<UpdateMarksPayload>({});
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  // Delete marks state
  const [deletingMarkId, setDeletingMarkId] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Fetch student details
  const { data: student, isLoading: isLoadingStudent } = useQuery({
    queryKey: ["student", studentId],
    queryFn: () => getStudentById(Number(studentId)),
    enabled: !!studentId,
  });

  // Fetch marks
  const {
    data: marks,
    isLoading: isLoadingMarks,
    isError: isErrorMarks,
    error: marksError,
  } = useQuery<MarksRecordWithDetails[]>({
    queryKey: ["student-marks", studentId, academicYearId],
    queryFn: () =>
      getStudentMarks(Number(studentId), {
        academic_year_id: academicYearId ? Number(academicYearId) : undefined,
      }),
    enabled: !!studentId,
    retry: false,
  });

  // Fetch comprehensive marks
  const {
    data: comprehensiveMarks,
    isLoading: isLoadingComprehensive,
    isError: isErrorComprehensive,
    error: comprehensiveError,
  } = useQuery({
    queryKey: ["student-marks-comprehensive", studentId, academicYearId],
    queryFn: () =>
      getStudentMarksComprehensive(Number(studentId), {
        academic_year_id: academicYearId ? Number(academicYearId) : undefined,
      }),
    enabled: !!studentId,
    retry: false,
  });

  // Update marks mutation
  const updateMarksMutation = useMutation({
    mutationFn: ({ marksId, payload }: { marksId: number; payload: UpdateMarksPayload }) =>
      updateMarks(marksId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-marks", studentId] });
      queryClient.invalidateQueries({ queryKey: ["student-marks-comprehensive", studentId] });
      setIsEditDialogOpen(false);
      setEditingMark(null);
      toast({
        title: "Success",
        description: "Marks updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.detail || "Failed to update marks.",
        variant: "destructive",
      });
    },
  });

  // Delete marks mutation
  const deleteMarksMutation = useMutation({
    mutationFn: (marksId: number) => deleteMarks(marksId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-marks", studentId] });
      queryClient.invalidateQueries({ queryKey: ["student-marks-comprehensive", studentId] });
      setIsDeleteDialogOpen(false);
      setDeletingMarkId(null);
      toast({
        title: "Success",
        description: "Marks deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.detail || "Failed to delete marks.",
        variant: "destructive",
      });
    },
  });

  const handleEditClick = (mark: MarksRecordWithDetails) => {
    setEditingMark(mark);
    setEditFormData({
      marks_obtained: mark.marks_obtained,
      max_marks: mark.max_marks,
      exam_date: mark.exam_date || undefined,
      remarks: mark.remarks || undefined,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = () => {
    if (!editingMark) return;
    updateMarksMutation.mutate({
      marksId: editingMark.id,
      payload: editFormData,
    });
  };

  const handleDeleteClick = (marksId: number) => {
    setDeletingMarkId(marksId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (deletingMarkId) {
      deleteMarksMutation.mutate(deletingMarkId);
    }
  };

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

  if (isLoadingStudent || isLoadingMarks) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  const fullName = student ? `${student.first_name} ${student.last_name}`.trim() : "Student";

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
            <h1 className="text-2xl font-bold text-foreground">{fullName} - Marks</h1>
            <p className="text-muted-foreground mt-1">View complete marks history and performance</p>
          </div>
        </div>
      </div>

      {/* Calculate aggregate metrics from subjects */}
      {(() => {
        if (!comprehensiveMarks?.subjects || comprehensiveMarks.subjects.length === 0) {
          return null;
        }
        
        const subjects = comprehensiveMarks.subjects;
        const totalSubjects = subjects.length;
        const passedSubjects = subjects.filter(s => s.is_pass).length;
        const totalMarksObtained = subjects.reduce((sum, s) => sum + s.total_marks_obtained, 0);
        const totalMaxMarks = subjects.reduce((sum, s) => sum + s.total_max_marks, 0);
        const aggregatePercentage = totalMaxMarks > 0 ? (totalMarksObtained / totalMaxMarks) * 100 : 0;
        const passPercentage = totalSubjects > 0 ? (passedSubjects / totalSubjects) * 100 : 0;
        
        // Calculate overall grade based on aggregate percentage
        const getOverallGrade = (percentage: number): string => {
          if (percentage >= 90) return "A+";
          if (percentage >= 80) return "A";
          if (percentage >= 70) return "B+";
          if (percentage >= 60) return "B";
          if (percentage >= 50) return "C";
          if (percentage >= 40) return "D";
          return "F";
        };
        
        const overallGrade = getOverallGrade(aggregatePercentage);
        
        return (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Overall Grade</p>
                  <p className="text-2xl font-bold text-foreground">{overallGrade}</p>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Aggregate %</p>
                  <p className="text-2xl font-bold text-foreground">{aggregatePercentage.toFixed(1)}%</p>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Minus className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Passed Subjects</p>
                  <p className="text-2xl font-bold text-foreground">
                    {passedSubjects} / {totalSubjects}
                  </p>
                </div>
              </div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pass %</p>
                  <p className="text-2xl font-bold text-foreground">{passPercentage.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      
      {/* Loading State */}
      {isLoadingComprehensive && (
        <div className="stat-card mb-6">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        </div>
      )}
      
      {/* Error State */}
      {isErrorComprehensive && (
        <div className="stat-card mb-6">
          <div className="text-center py-8">
            <p className="text-danger mb-2">Failed to load comprehensive marks data</p>
            <p className="text-sm text-muted-foreground">
              {(comprehensiveError as any)?.response?.data?.detail || "An error occurred while fetching marks data."}
            </p>
          </div>
        </div>
      )}

      {/* Subject-wise Performance */}
      {comprehensiveMarks?.subjects && comprehensiveMarks.subjects.length > 0 ? (
        <div className="stat-card mb-6 animate-fade-in">
          <h3 className="text-lg font-semibold text-foreground mb-4">Subject-wise Performance</h3>
          <div className="space-y-6">
            {comprehensiveMarks.subjects.map((subjectData, index) => (
              <div key={subjectData.subject?.id || index} className="p-5 rounded-xl bg-secondary/30 border border-border/50">
                {/* Subject Header */}
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-border/50">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-foreground">{subjectData.subject?.name || "Unknown Subject"}</h4>
                      <span className="text-xs text-muted-foreground">({subjectData.subject?.code || ""})</span>
                      <span
                        className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium",
                          subjectData.is_pass
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger"
                        )}
                      >
                        {subjectData.is_pass ? "Pass" : "Fail"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Exams: {subjectData.exam_count}</span>
                      <span>Passed: {subjectData.passed_exams}</span>
                      {subjectData.failed_exams > 0 && <span className="text-danger">Failed: {subjectData.failed_exams}</span>}
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-3xl font-bold text-foreground">
                      {subjectData.overall_percentage?.toFixed(1) || "0.0"}%
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {subjectData.total_marks_obtained?.toFixed(0) || "0"} / {subjectData.total_max_marks?.toFixed(0) || "0"}
                    </p>
                    <p className="text-sm font-medium text-foreground mt-1">
                      Grade: {subjectData.overall_grade || "N/A"}
                    </p>
                  </div>
                </div>
                
                {/* Best/Worst Exam Info */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 rounded-lg bg-success/5 border border-success/20">
                    <p className="text-xs text-muted-foreground mb-1">Best Exam</p>
                    <p className="font-semibold text-foreground">{subjectData.best_exam_type || "N/A"}</p>
                    <p className="text-sm text-success">{subjectData.best_exam_percentage?.toFixed(1) || "0.0"}%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-warning/5 border border-warning/20">
                    <p className="text-xs text-muted-foreground mb-1">Worst Exam</p>
                    <p className="font-semibold text-foreground">{subjectData.worst_exam_type || "N/A"}</p>
                    <p className="text-sm text-warning">{subjectData.worst_exam_percentage?.toFixed(1) || "0.0"}%</p>
                  </div>
                </div>
                
                {/* Exam Type Breakdown */}
                {subjectData.exam_type_breakdown && subjectData.exam_type_breakdown.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-foreground mb-2">Exam Breakdown:</p>
                    {subjectData.exam_type_breakdown.map((exam, examIndex) => (
                      <div key={exam.exam_type_id || examIndex} className="flex items-center justify-between p-3 rounded-lg bg-background/50">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-foreground">{exam.exam_type_name || "Unknown Exam"}</span>
                            <span className="text-xs text-muted-foreground">({exam.exam_type_code || ""})</span>
                            {exam.exam_date && (
                              <span className="text-xs text-muted-foreground">• {new Date(exam.exam_date).toLocaleDateString()}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-sm">
                            <span className="text-muted-foreground">
                              {exam.marks_obtained || 0} / {exam.max_marks || 0}
                            </span>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-muted-foreground">{(exam.percentage || 0).toFixed(1)}%</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "px-3 py-1 rounded-full text-xs font-medium",
                              exam.grade === "A" || exam.grade === "A+"
                                ? "bg-success/10 text-success"
                                : exam.grade === "B" || exam.grade === "B+"
                                ? "bg-primary/10 text-primary"
                                : exam.grade === "C"
                                ? "bg-warning/10 text-warning"
                                : "bg-danger/10 text-danger"
                            )}
                          >
                            {exam.grade || "N/A"}
                          </span>
                          {exam.is_pass ? (
                            <span className="text-xs text-success">✓</span>
                          ) : (
                            <span className="text-xs text-danger">✗</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : comprehensiveMarks && !isLoadingComprehensive ? (
        <div className="stat-card mb-6 animate-fade-in">
          <div className="text-center py-8">
            <p className="text-muted-foreground">No marks data available for this student yet.</p>
            <p className="text-sm text-muted-foreground mt-2">
              Marks will appear here once they are uploaded for this student.
            </p>
          </div>
        </div>
      ) : null}

      {/* All Marks Records - Use all_marks from comprehensive response or fallback to separate API */}
      <div className="stat-card animate-fade-in">
        <h3 className="text-lg font-semibold text-foreground mb-4">All Marks Records</h3>
        {(() => {
          // Collect all marks from comprehensive response
          const allMarksFromComprehensive = comprehensiveMarks?.subjects?.flatMap(subject => 
            subject.all_marks?.map(mark => ({
              ...mark,
              subject: subject.subject,
              exam_type: {
                id: mark.exam_type_id,
                name: subject.exam_type_breakdown?.find(e => e.exam_type_id === mark.exam_type_id)?.exam_type_name || "Unknown",
              }
            })) || []
          ) || [];
          
          // Use comprehensive marks if available, otherwise use separate marks API
          const displayMarks = allMarksFromComprehensive.length > 0 ? allMarksFromComprehensive : marks;
          const isLoading = isLoadingComprehensive || isLoadingMarks;
          
          if (isLoading) {
            return (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            );
          }
          
          if (displayMarks && Array.isArray(displayMarks) && displayMarks.length > 0) {
            // Sort by exam_date descending (most recent first)
            const sortedMarks = [...displayMarks].sort((a, b) => {
              const dateA = a.exam_date ? new Date(a.exam_date).getTime() : 0;
              const dateB = b.exam_date ? new Date(b.exam_date).getTime() : 0;
              return dateB - dateA;
            });
            
            return (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Subject</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Exam Type</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Marks</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Percentage</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Grade</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Status</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedMarks.map((mark: any, index: number) => (
                  <tr
                    key={mark.id}
                    className={cn(
                      "table-row",
                      index % 2 === 0 ? "bg-secondary/20" : ""
                    )}
                  >
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-foreground">{mark.subject?.name || "N/A"}</p>
                        <p className="text-xs text-muted-foreground">{mark.subject?.code || ""}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-foreground">{mark.exam_type?.name || "N/A"}</td>
                    <td className="py-3 px-4 text-foreground">
                      {mark.marks_obtained} / {mark.max_marks}
                    </td>
                    <td className="py-3 px-4 text-foreground">{(mark.percentage || 0).toFixed(1)}%</td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium",
                          mark.grade === "A" || mark.grade === "A+"
                            ? "bg-success/10 text-success"
                            : mark.grade === "B" || mark.grade === "B+"
                            ? "bg-primary/10 text-primary"
                            : mark.grade === "C"
                            ? "bg-warning/10 text-warning"
                            : "bg-danger/10 text-danger"
                        )}
                      >
                        {mark.grade}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {mark.exam_date ? new Date(mark.exam_date).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium",
                          mark.is_pass ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                        )}
                      >
                        {mark.is_pass ? "Pass" : "Fail"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEditClick(mark)}
                        >
                          <Edit2 className="w-4 h-4 text-primary" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDeleteClick(mark.id)}
                        >
                          <Trash2 className="w-4 h-4 text-danger" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            );
          }
          
          return (
            <div className="text-center py-12 text-muted-foreground">
              No marks records found for this student.
            </div>
          );
        })()}
      </div>

      {/* Edit Marks Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Marks</DialogTitle>
          </DialogHeader>
          {editingMark && (
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Subject</label>
                <Input
                  value={editingMark.subject?.name || "N/A"}
                  disabled
                  className="bg-secondary/30"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Exam Type</label>
                <Input
                  value={editingMark.exam_type?.name || "N/A"}
                  disabled
                  className="bg-secondary/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Marks Obtained</label>
                  <Input
                    type="number"
                    value={editFormData.marks_obtained || ""}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        marks_obtained: Number(e.target.value),
                      })
                    }
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Max Marks</label>
                  <Input
                    type="number"
                    value={editFormData.max_marks || ""}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        max_marks: Number(e.target.value),
                      })
                    }
                    min="0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Exam Date</label>
                <Input
                  type="date"
                  value={editFormData.exam_date || ""}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      exam_date: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Remarks</label>
                <textarea
                  value={editFormData.remarks || ""}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      remarks: e.target.value,
                    })
                  }
                  rows={3}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="gradient"
              onClick={handleEditSubmit}
              disabled={updateMarksMutation.isPending}
            >
              {updateMarksMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Marks"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the marks entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-danger text-danger-foreground hover:bg-danger/90"
              disabled={deleteMarksMutation.isPending}
            >
              {deleteMarksMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
};

export default StudentMarks;

