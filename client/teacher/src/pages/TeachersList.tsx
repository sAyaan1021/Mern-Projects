import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, Users, Search, Mail, GraduationCap, UserCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { listInstituteTeachers, getInstituteTeachersById, TeacherSummary } from "@/services/teacherService";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const TeachersList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInstituteId, setSelectedInstituteId] = useState<number | null>(null);
  const [isActiveFilter, setIsActiveFilter] = useState<boolean | null>(null);

  // Fetch teachers - use institute-specific if institute ID is selected, otherwise all institute teachers
  const {
    data: teachers,
    isLoading: isLoadingTeachers,
    isError: isErrorTeachers,
  } = useQuery<TeacherSummary[]>({
    queryKey: ["teachers", selectedInstituteId, isActiveFilter],
    queryFn: () => {
      if (selectedInstituteId) {
        return getInstituteTeachersById(selectedInstituteId, {
          is_active: isActiveFilter ?? undefined,
        });
      }
      return listInstituteTeachers({
        is_active: isActiveFilter ?? undefined,
      });
    },
  });

  const filteredTeachers = teachers?.filter((teacher) => {
    if (!searchQuery.trim()) return true;
    const fullName = `${teacher.first_name} ${teacher.last_name}`.trim().toLowerCase();
    const term = searchQuery.toLowerCase();
    return (
      fullName.includes(term) ||
      teacher.email.toLowerCase().includes(term) ||
      teacher.employee_id?.toLowerCase().includes(term) ||
      teacher.specialization?.toLowerCase().includes(term)
    );
  }) || [];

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
            <h1 className="text-2xl font-bold text-foreground">Teachers</h1>
            <p className="text-muted-foreground mt-1">View all teachers in your institute</p>
          </div>
        </div>
        <Link to="/students/by-teacher">
          <Button variant="outline" className="gap-2">
            <Users className="w-4 h-4" />
            View Students by Teacher
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="stat-card mb-6 animate-fade-in">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search teachers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={isActiveFilter === null ? "all" : isActiveFilter.toString()}
              onChange={(e) =>
                setIsActiveFilter(
                  e.target.value === "all" ? null : e.target.value === "true"
                )
              }
              className="h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            >
              <option value="all">All Status</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Teachers Grid */}
      <div className="stat-card overflow-hidden animate-fade-in">
        {isLoadingTeachers ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : isErrorTeachers ? (
          <div className="text-center py-12 text-danger">
            Failed to load teachers. Please try again.
          </div>
        ) : filteredTeachers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {searchQuery ? "No teachers found matching your search." : "No teachers found."}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
              {filteredTeachers.map((teacher, index) => {
                const fullName = `${teacher.first_name} ${teacher.last_name}`.trim();
                const initials = fullName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2);

                return (
                  <div
                    key={teacher.id}
                    className={cn(
                      "p-6 rounded-xl bg-secondary/30 border border-border/50 hover:border-primary/50 transition-all animate-slide-in",
                      index % 2 === 0 ? "bg-secondary/20" : ""
                    )}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-xl font-bold text-foreground">{initials}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground text-lg mb-1">{fullName}</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="w-4 h-4" />
                            <span className="truncate">{teacher.email}</span>
                          </div>
                          {teacher.employee_id && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <UserCheck className="w-4 h-4" />
                              <span>ID: {teacher.employee_id}</span>
                            </div>
                          )}
                          {teacher.specialization && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <GraduationCap className="w-4 h-4" />
                              <span>{teacher.specialization}</span>
                            </div>
                          )}
                          {teacher.experience_years !== null && (
                            <div className="text-muted-foreground">
                              Experience: {teacher.experience_years} years
                            </div>
                          )}
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Total Students</p>
                            <p className="text-lg font-bold text-foreground">
                              {teacher.total_students}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "px-3 py-1 rounded-full text-xs font-medium",
                              teacher.is_active
                                ? "bg-success/10 text-success"
                                : "bg-danger/10 text-danger"
                            )}
                          >
                            {teacher.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <div className="mt-4">
                          <Link to={`/students/by-teacher?teacher_id=${teacher.id}`}>
                            <Button variant="outline" size="sm" className="w-full">
                              View Students
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                Showing {filteredTeachers.length} of {teachers?.length || 0} teachers
              </p>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeachersList;

