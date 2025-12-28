import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, Save, ArrowLeft, User, Phone, Mail, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createStudent } from "@/services/studentService";
import { useQuery } from "@tanstack/react-query";
import { listInstituteTeachers, TeacherSummary } from "@/services/teacherService";

const AddStudent = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    class: "",
    section: "",
    rollNo: "",
    email: "",
    phone: "",
    parentPhone: "",
    address: "",
    dateOfBirth: "",
    classTeacherId: "",
  });

  const {
    data: teachers,
    isLoading: isTeachersLoading,
    isError: isTeachersError,
  } = useQuery<TeacherSummary[]>({
    queryKey: ["teachers", "institute"],
    queryFn: () => listInstituteTeachers({ is_active: true }),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.rollNo ||
      !formData.class ||
      !formData.classTeacherId
    ) {
      toast({
        title: "Missing information",
        description: "Please fill in first name, last name, email, class, roll number and class teacher.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const enrollmentNumber = formData.rollNo;
      const currentClass = `${formData.class}${formData.section}`.trim();
      const classTeacherIdNumber = parseInt(formData.classTeacherId, 10);

      await createStudent({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        enrollment_number: enrollmentNumber,
        current_class: currentClass || undefined,
        roll_number: formData.rollNo || undefined,
        phone: formData.phone || undefined,
        parent_phone: formData.parentPhone || undefined,
        address: formData.address || undefined,
        date_of_birth: formData.dateOfBirth || undefined,
        class_teacher_id: Number.isNaN(classTeacherIdNumber) ? undefined : classTeacherIdNumber,
      });

      toast({
        title: "Student Added",
        description: "New student has been successfully created in the system.",
      });
      navigate("/students");
    } catch (error: any) {
      const message = error?.response?.data?.detail || "Failed to create student. Please try again.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 animate-fade-in">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="h-10 w-10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add New Student</h1>
          <p className="text-muted-foreground mt-1">Fill in the student details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Photo Upload */}
          <div className="lg:col-span-1">
            <div className="stat-card animate-fade-in">
              <h3 className="text-lg font-semibold text-foreground mb-6">Student Photo</h3>
              <div className="flex flex-col items-center">
                <div className="relative">
                  <div className="w-40 h-40 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center border-2 border-dashed border-border">
                    <User className="w-16 h-16 text-muted-foreground" />
                  </div>
                  <button
                    type="button"
                    className="absolute bottom-2 right-2 w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  Click to upload or drag and drop<br />
                  PNG, JPG up to 5MB
                </p>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="stat-card animate-fade-in">
              <h3 className="text-lg font-semibold text-foreground mb-6">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">First Name</label>
                  <Input
                    name="firstName"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Last Name</label>
                  <Input
                    name="lastName"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Date of Birth</label>
                  <Input
                    name="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="email"
                      type="email"
                      placeholder="student@school.edu"
                      value={formData.email}
                      onChange={handleChange}
                      className="pl-12"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Class & Teacher Information */}
            <div className="stat-card animate-fade-in">
              <h3 className="text-lg font-semibold text-foreground mb-6">Class & Teacher Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Class</label>
                  <select
                    name="class"
                    value={formData.class}
                    onChange={handleChange}
                    className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  >
                    <option value="">Select class</option>
                    <option value="9">Class 9</option>
                    <option value="10">Class 10</option>
                    <option value="11">Class 11</option>
                    <option value="12">Class 12</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Section</label>
                  <select
                    name="section"
                    value={formData.section}
                    onChange={handleChange}
                    className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  >
                    <option value="">Select section</option>
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Roll Number</label>
                  <Input
                    name="rollNo"
                    placeholder="Enter roll number"
                    value={formData.rollNo}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Class Teacher</label>
                  <select
                    name="classTeacherId"
                    value={formData.classTeacherId}
                    onChange={handleChange}
                    disabled={isTeachersLoading || isTeachersError}
                    className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  >
                    <option value="">
                      {isTeachersLoading
                        ? "Loading teachers..."
                        : isTeachersError
                        ? "Failed to load teachers"
                        : "Select class teacher"}
                    </option>
                    {teachers?.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.first_name} {teacher.last_name} ({teacher.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="stat-card animate-fade-in">
              <h3 className="text-lg font-semibold text-foreground mb-6">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Student Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="phone"
                      placeholder="+1 234-567-8900"
                      value={formData.phone}
                      onChange={handleChange}
                      className="pl-12"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Parent Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      name="parentPhone"
                      placeholder="+1 234-567-8900"
                      value={formData.parentPhone}
                      onChange={handleChange}
                      className="pl-12"
                    />
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground">Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 w-5 h-5 text-muted-foreground" />
                    <textarea
                      name="address"
                      placeholder="Enter full address"
                      value={formData.address}
                      onChange={handleChange}
                      rows={3}
                      className="w-full rounded-xl border border-input bg-secondary/30 px-4 py-3 pl-12 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" variant="gradient" className="gap-2" disabled={isSubmitting}>
                <Save className="w-4 h-4" />
                {isSubmitting ? "Saving..." : "Save Student"}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default AddStudent;
