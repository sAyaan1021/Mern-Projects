import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, BookOpen, Loader2, AlertCircle } from 'lucide-react';
import { getSubjects, createSubject, updateSubject, deleteSubject } from '../services/subjectService';
import { getTeachersByInstitute } from '../services/teacherService';
import { useAuth } from '../contexts/AuthContext';

interface CourseManagementProps {
  role: 'school' | 'institution';
}

export function CourseManagement({ role }: CourseManagementProps) {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    max_marks: '100',
  });

  useEffect(() => {
    fetchSubjects();
    fetchTeachers();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = { limit: 1000 };
      if (searchQuery) {
        params.search = searchQuery;
      }
      const data = await getSubjects(params);
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to fetch subjects');
      console.error('Error fetching subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const instituteId = user?.institute_data?.id;
      if (instituteId) {
        const data = await getTeachersByInstitute(instituteId);
        setTeachers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error fetching teachers:', err);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchQuery) {
        fetchSubjects();
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const filteredSubjects = subjects.filter(subject => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      subject.name?.toLowerCase().includes(query) ||
      subject.code?.toLowerCase().includes(query) ||
      subject.description?.toLowerCase().includes(query)
    );
  });

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);

      const subjectData = {
        name: formData.name,
        code: formData.code || undefined,
        description: formData.description || undefined,
        max_marks: formData.max_marks ? parseInt(formData.max_marks) : 100,
      };

      if (editingSubject) {
        await updateSubject(editingSubject.id, subjectData);
      } else {
        await createSubject(subjectData);
      }

      await fetchSubjects();
      setShowModal(false);
      setEditingSubject(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        max_marks: '100',
      });
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to save subject');
      console.error('Error saving subject:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (subject: any) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name || '',
      code: subject.code || '',
      description: subject.description || '',
      max_marks: subject.max_marks?.toString() || '100',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    try {
      await deleteSubject(id);
      await fetchSubjects();
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to delete subject');
      console.error('Error deleting subject:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-800 mb-2">Subject Management</h1>
          <p className="text-gray-600">Manage subjects and curriculum</p>
        </div>
        <button
          onClick={() => {
            setEditingSubject(null);
            setFormData({
              name: '',
              code: '',
              description: '',
              max_marks: '100',
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition shadow-lg hover:shadow-xl"
        >
          <Plus size={20} />
          Add Subject
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by subject name or code..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>All Departments</option>
            <option>Computer Science</option>
            <option>Engineering</option>
            <option>Business</option>
            <option>Science</option>
            <option>Mathematics</option>
          </select>
          <select className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>All Semesters</option>
            <option>1st Semester</option>
            <option>2nd Semester</option>
            <option>3rd Semester</option>
            <option>4th Semester</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Subjects Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No subjects found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map((subject) => (
            <div
              key={subject.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-blue-50 rounded-xl">
                  <BookOpen size={24} className="text-blue-600" />
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => handleEdit(subject)}
                    className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition active:scale-95"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(subject.id)}
                    className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition active:scale-95"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h3 className="text-gray-800 mb-1">{subject.name || 'Unnamed Subject'}</h3>
              {subject.code && (
                <p className="text-sm text-blue-600 mb-4">{subject.code}</p>
              )}

              <div className="space-y-2 mb-4">
                {subject.max_marks && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Max Marks:</span>
                    <span className="text-gray-900">{subject.max_marks}</span>
                  </div>
                )}
                {subject.specialization && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Specialization:</span>
                    <span className="text-gray-900">{subject.specialization}</span>
                  </div>
                )}
                {subject.description && (
                  <div className="text-sm text-gray-600 line-clamp-2">
                    {subject.description}
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Status:</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    subject.is_active !== false 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {subject.is_active !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Course Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-gray-800">{editingSubject ? 'Edit Subject' : 'Add New Subject'}</h2>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setEditingSubject(null);
                  setError(null);
                }} 
                className="p-2 hover:bg-gray-100 rounded-lg transition active:scale-95"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddCourse} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2 text-red-700 text-sm">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Subject Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Mathematics"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">Subject Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g., MATH101"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">Max Marks</label>
                  <input
                    type="number"
                    value={formData.max_marks}
                    onChange={(e) => setFormData({ ...formData, max_marks: e.target.value })}
                    min="1"
                    max="200"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-700 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Brief description of the subject..."
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingSubject(null);
                    setError(null);
                    setFormData({
                      name: '',
                      code: '',
                      description: '',
                      max_marks: '100',
                    });
                  }}
                  disabled={submitting}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      {editingSubject ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    editingSubject ? 'Update Subject' : 'Add Subject'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}