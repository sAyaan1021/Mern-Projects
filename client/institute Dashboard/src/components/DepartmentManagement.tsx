import { useState } from 'react';
import { Plus, Users, UserCheck, BookOpen, X, Edit2, Trash2, Eye, Building2, TrendingUp, Award } from 'lucide-react';

interface DepartmentManagementProps {
  role: 'school' | 'institution';
}

interface Department {
  id: string;
  name: string;
  hod: string;
  hodEmail: string;
  teachers: number;
  students: number;
  courses: number;
  color: string;
  established: string;
  avgGPA: string;
}

const mockDepartments: Department[] = [
  { id: 'DEPT001', name: 'Computer Science', hod: 'Dr. Robert Johnson', hodEmail: 'robert.j@institution.edu', teachers: 28, students: 645, courses: 12, color: 'blue', established: '2010', avgGPA: '3.6' },
  { id: 'DEPT002', name: 'Mechanical Engineering', hod: 'Prof. Lisa Anderson', hodEmail: 'lisa.a@institution.edu', teachers: 32, students: 720, courses: 15, color: 'indigo', established: '2008', avgGPA: '3.4' },
  { id: 'DEPT003', name: 'Business Administration', hod: 'Dr. James Wilson', hodEmail: 'james.w@institution.edu', teachers: 18, students: 380, courses: 8, color: 'purple', established: '2012', avgGPA: '3.5' },
  { id: 'DEPT004', name: 'Electronics & Communication', hod: 'Ms. Emily Davis', hodEmail: 'emily.d@institution.edu', teachers: 24, students: 520, courses: 10, color: 'cyan', established: '2009', avgGPA: '3.7' },
  { id: 'DEPT005', name: 'Civil Engineering', hod: 'Dr. Michael Brown', hodEmail: 'michael.b@institution.edu', teachers: 15, students: 285, courses: 7, color: 'emerald', established: '2011', avgGPA: '3.3' },
  { id: 'DEPT006', name: 'Information Technology', hod: 'Prof. Sarah Miller', hodEmail: 'sarah.m@institution.edu', teachers: 20, students: 450, courses: 9, color: 'violet', established: '2013', avgGPA: '3.8' },
];

export function DepartmentManagement({ role }: DepartmentManagementProps) {
  const [departments, setDepartments] = useState<Department[]>(mockDepartments);
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    hod: '',
    hodEmail: '',
    established: '',
    color: 'blue',
  });

  const handleAddDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && selectedDepartment) {
      // Update existing department
      setDepartments(departments.map(dept => 
        dept.id === selectedDepartment.id 
          ? { ...dept, ...formData }
          : dept
      ));
    } else {
      // Add new department
      const newDepartment: Department = {
        id: `DEPT${String(departments.length + 1).padStart(3, '0')}`,
        name: formData.name,
        hod: formData.hod,
        hodEmail: formData.hodEmail,
        established: formData.established,
        teachers: 0,
        students: 0,
        courses: 0,
        color: formData.color,
        avgGPA: '0.0'
      };
      setDepartments([...departments, newDepartment]);
    }
    setShowModal(false);
    setIsEditing(false);
    resetForm();
  };

  const handleEdit = (dept: Department) => {
    setSelectedDepartment(dept);
    setFormData({
      name: dept.name,
      hod: dept.hod,
      hodEmail: dept.hodEmail,
      established: dept.established,
      color: dept.color,
    });
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this department? This action cannot be undone.')) {
      setDepartments(departments.filter(dept => dept.id !== id));
    }
  };

  const viewDetails = (dept: Department) => {
    setSelectedDepartment(dept);
    setShowDetailsModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      hod: '',
      hodEmail: '',
      established: '',
      color: 'blue',
    });
    setSelectedDepartment(null);
  };

  const colorClasses = {
    blue: { gradient: 'from-blue-500 to-blue-600', bg: 'bg-blue-500', light: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
    indigo: { gradient: 'from-indigo-500 to-indigo-600', bg: 'bg-indigo-500', light: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200' },
    purple: { gradient: 'from-purple-500 to-purple-600', bg: 'bg-purple-500', light: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
    cyan: { gradient: 'from-cyan-500 to-cyan-600', bg: 'bg-cyan-500', light: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-200' },
    emerald: { gradient: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-500', light: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' },
    violet: { gradient: 'from-violet-500 to-violet-600', bg: 'bg-violet-500', light: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200' },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-800 mb-2">Department Management</h1>
          <p className="text-gray-600">Manage academic departments and their resources</p>
        </div>
        <button
          onClick={() => {
            setIsEditing(false);
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 active:bg-blue-700 active:scale-95 transition shadow-lg"
        >
          <Plus size={20} />
          Add Department
        </button>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Departments</p>
            <Building2 size={20} className="text-blue-600" />
          </div>
          <p className="text-gray-800">{departments.length}</p>
          <p className="text-xs text-gray-500 mt-1">Active departments</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Teachers</p>
            <UserCheck size={20} className="text-green-600" />
          </div>
          <p className="text-gray-800">{departments.reduce((acc, dept) => acc + dept.teachers, 0)}</p>
          <p className="text-xs text-gray-500 mt-1">Across all departments</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Students</p>
            <Users size={20} className="text-purple-600" />
          </div>
          <p className="text-gray-800">{departments.reduce((acc, dept) => acc + dept.students, 0)}</p>
          <p className="text-xs text-gray-500 mt-1">Enrolled students</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-600">Total Courses</p>
            <BookOpen size={20} className="text-orange-600" />
          </div>
          <p className="text-gray-800">{departments.reduce((acc, dept) => acc + dept.courses, 0)}</p>
          <p className="text-xs text-gray-500 mt-1">Active courses</p>
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const colors = colorClasses[dept.color as keyof typeof colorClasses];
          return (
            <div
              key={dept.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition"
            >
              <div className={`bg-gradient-to-r ${colors.gradient} p-6 text-white`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="mb-1">{dept.name}</h3>
                    <p className="text-xs opacity-90">ID: {dept.id}</p>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => viewDetails(dept)}
                      className="p-1.5 bg-white/20 hover:bg-white/30 active:bg-white/40 active:scale-95 rounded-lg transition"
                      title="View Details"
                    >
                      <Eye size={14} />
                    </button>
                    <button 
                      onClick={() => handleEdit(dept)}
                      className="p-1.5 bg-white/20 hover:bg-white/30 active:bg-white/40 active:scale-95 rounded-lg transition"
                      title="Edit"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      onClick={() => handleDelete(dept.id)}
                      className="p-1.5 bg-white/20 hover:bg-white/30 active:bg-white/40 active:scale-95 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm opacity-90">
                  <UserCheck size={16} />
                  <span>HOD: {dept.hod}</span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className={`${colors.light} rounded-xl p-3`}>
                    <div className="flex items-center gap-2 mb-1">
                      <UserCheck size={16} className={colors.text} />
                      <p className="text-xs text-gray-600">Teachers</p>
                    </div>
                    <p className={`${colors.text}`}>{dept.teachers}</p>
                  </div>
                  <div className={`${colors.light} rounded-xl p-3`}>
                    <div className="flex items-center gap-2 mb-1">
                      <Users size={16} className={colors.text} />
                      <p className="text-xs text-gray-600">Students</p>
                    </div>
                    <p className={`${colors.text}`}>{dept.students}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <BookOpen size={16} className="text-gray-600" />
                      <p className="text-xs text-gray-600">Courses</p>
                    </div>
                    <p className="text-gray-800">{dept.courses}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Award size={16} className="text-gray-600" />
                      <p className="text-xs text-gray-600">Avg GPA</p>
                    </div>
                    <p className="text-gray-800">{dept.avgGPA}</p>
                  </div>
                </div>

                <div className={`${colors.light} border ${colors.border} rounded-xl p-3`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Established</p>
                      <p className={`${colors.text}`}>{dept.established}</p>
                    </div>
                    <TrendingUp size={20} className={colors.text} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Department Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-gray-800">{isEditing ? 'Edit Department' : 'Add New Department'}</h2>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setIsEditing(false);
                  resetForm();
                }} 
                className="p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddDepartment} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-700 mb-2">Department Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Computer Science"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">Head of Department *</label>
                  <input
                    type="text"
                    value={formData.hod}
                    onChange={(e) => setFormData({ ...formData, hod: e.target.value })}
                    placeholder="e.g., Dr. John Smith"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">HOD Email *</label>
                  <input
                    type="email"
                    value={formData.hodEmail}
                    onChange={(e) => setFormData({ ...formData, hodEmail: e.target.value })}
                    placeholder="e.g., john.smith@institution.edu"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-700 mb-2">Established Year *</label>
                  <input
                    type="text"
                    value={formData.established}
                    onChange={(e) => setFormData({ ...formData, established: e.target.value })}
                    placeholder="e.g., 2010"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-700 mb-2">Color Theme *</label>
                  <div className="grid grid-cols-6 gap-3">
                    {Object.entries(colorClasses).map(([color, classes]) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`h-12 rounded-xl bg-gradient-to-r ${classes.gradient} hover:scale-105 transition ${
                          formData.color === color ? 'ring-4 ring-offset-2 ring-blue-500' : ''
                        }`}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setIsEditing(false);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 active:bg-gray-100 active:scale-95 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 active:bg-blue-700 active:scale-95 transition"
                >
                  {isEditing ? 'Update Department' : 'Add Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Department Details Modal */}
      {showDetailsModal && selectedDepartment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-gray-800">{selectedDepartment.name}</h2>
                <p className="text-sm text-gray-600 mt-1">Department Details</p>
              </div>
              <button 
                onClick={() => setShowDetailsModal(false)} 
                className="p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Header Card */}
              <div className={`bg-gradient-to-r ${colorClasses[selectedDepartment.color as keyof typeof colorClasses].gradient} rounded-2xl p-6 text-white`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs opacity-90 mb-1">Department ID</p>
                    <h3 className="mb-4">{selectedDepartment.id}</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <UserCheck size={18} />
                        <div>
                          <p className="text-sm opacity-90">Head of Department</p>
                          <p className="">{selectedDepartment.hod}</p>
                        </div>
                      </div>
                      <p className="text-sm opacity-90 pl-7">{selectedDepartment.hodEmail}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-90 mb-1">Established</p>
                    <p className="">{selectedDepartment.established}</p>
                  </div>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                  <UserCheck size={24} className="text-blue-600 mx-auto mb-2" />
                  <p className="text-gray-800 mb-1">{selectedDepartment.teachers}</p>
                  <p className="text-xs text-gray-600">Teachers</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 text-center">
                  <Users size={24} className="text-purple-600 mx-auto mb-2" />
                  <p className="text-gray-800 mb-1">{selectedDepartment.students}</p>
                  <p className="text-xs text-gray-600">Students</p>
                </div>
                <div className="bg-orange-50 rounded-xl p-4 text-center">
                  <BookOpen size={24} className="text-orange-600 mx-auto mb-2" />
                  <p className="text-gray-800 mb-1">{selectedDepartment.courses}</p>
                  <p className="text-xs text-gray-600">Courses</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <Award size={24} className="text-green-600 mx-auto mb-2" />
                  <p className="text-gray-800 mb-1">{selectedDepartment.avgGPA}</p>
                  <p className="text-xs text-gray-600">Avg GPA</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    setShowDetailsModal(false);
                    handleEdit(selectedDepartment);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 active:bg-blue-200 active:scale-95 transition"
                >
                  Edit Department
                </button>
                <button className="flex-1 px-4 py-2 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 active:bg-gray-200 active:scale-95 transition">
                  View Reports
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
