import { useState, useEffect } from 'react';
import { School, Filter, Download, Lock, Unlock, Loader2, AlertCircle, Eye, X, Users, GraduationCap, BookOpen, TrendingUp, BarChart3 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { apiService } from '../services/api';
import { useStatesSimple, useStateDistricts } from '../hooks/useLocations';

interface Institute {
  id: number;
  name: string;
  code: string;
  email?: string;
  phone?: string;
  address?: string;
  district: string;
  state: string;
  pincode?: string;
  institute_type: string;
  affiliation_number?: string;
  establishment_year?: number;
  total_students?: number;
  active_students?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

interface InstituteAnalytics {
  institute: any;
  generated_at: string;
  student_statistics: {
    total_students: number;
    active_students: number;
    average_marks: number;
    average_attendance: number;
    gender_distribution: { [key: string]: number };
    class_distribution: { [key: string]: number };
    total_passed_students: number;
    pass_percentage: number;
  };
  teacher_statistics: {
    total_teachers: number;
    active_teachers: number;
    average_experience_years: number;
    gender_distribution: { [key: string]: number };
    qualification_distribution: { [key: string]: number };
  };
  ratios_and_rates: {
    teacher_student_ratio: number;
  };
  institute_statistics: {
    average_marks: number;
    average_attendance: number;
    average_teacher_experience: number;
  };
  subject_analytics: Array<{
    subject_id: number;
    subject_name: string;
    subject_code: string;
    average_score: number;
    total_exams: number;
    passed_exams: number;
    pass_rate: number;
    min_score: number;
    max_score: number;
  }>;
  attendance_statistics: {
    total_attendance_records: number;
    present_count: number;
    absent_count: number;
    overall_attendance_percentage: number;
    status_breakdown: { [key: string]: number };
  };
  marks_statistics: {
    total_exams: number;
    passed_exams: number;
    failed_exams: number;
    pass_rate: number;
    average_percentage: number;
    grade_distribution: { [key: string]: number };
  };
}

export default function InstitutionDataView() {
  const [institutions, setInstitutions] = useState<Institute[]>([]);
  const [frozenColumns, setFrozenColumns] = useState(false);
  const [stateFilter, setStateFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [instituteTypeFilter, setInstituteTypeFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedInstituteId, setSelectedInstituteId] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<InstituteAnalytics | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);

  const { states } = useStatesSimple();
  const { districts } = useStateDistricts(stateFilter);

  useEffect(() => {
    loadInstitutions();
  }, [stateFilter, districtFilter, instituteTypeFilter]);

  const loadInstitutions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const params: any = { skip: 0, limit: 1000 };
      if (stateFilter) params.state = stateFilter;
      if (districtFilter) params.district = districtFilter;
      if (instituteTypeFilter) params.institute_type = instituteTypeFilter;
      
      const data = await apiService.getAllInstitutesSuperAdmin(params);
      const institutes = data.institutes || [];
      setInstitutions(institutes);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to load institutions');
      console.error('Institutions API error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    const dataToExport = institutions.map(inst => ({
      'Institution Name': inst.name,
      'Code': inst.code,
      'Email': inst.email || '',
      'Phone': inst.phone || '',
      'Address': inst.address || '',
      'District': inst.district,
      'State': inst.state,
      'Pincode': inst.pincode || '',
      'Institute Type': inst.institute_type,
      'Affiliation Number': inst.affiliation_number || '',
      'Establishment Year': inst.establishment_year || '',
      'Total Students': inst.total_students || 0,
      'Active Students': inst.active_students || 0,
      'Status': inst.is_active ? 'Active' : 'Inactive',
      'Created At': inst.created_at ? new Date(inst.created_at).toLocaleDateString() : ''
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Institutions');
    XLSX.writeFile(wb, `institutions-data-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleViewAnalytics = async (instituteId: number) => {
    setSelectedInstituteId(instituteId);
    setAnalytics(null);
    setAnalyticsError(null);
    
    try {
      setIsLoadingAnalytics(true);
      const data = await apiService.getInstituteAnalytics(instituteId);
      setAnalytics(data);
    } catch (err: any) {
      const errorDetail = err.response?.data?.detail;
      let errorMessage = 'Failed to load analytics';
      
      if (Array.isArray(errorDetail)) {
        errorMessage = errorDetail.map((e: any) => e.msg || e).join(', ');
      } else if (typeof errorDetail === 'string') {
        errorMessage = errorDetail;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setAnalyticsError(errorMessage);
      console.error('Failed to fetch analytics:', err);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const closeModal = () => {
    setSelectedInstituteId(null);
    setAnalytics(null);
    setAnalyticsError(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg border-0 p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <School className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Institution Data Management</h2>
              <p className="text-gray-600 mt-1">View and manage all educational institutions</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setFrozenColumns(!frozenColumns)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                frozenColumns
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {frozenColumns ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
              {frozenColumns ? 'Unfreeze Columns' : 'Freeze Columns'}
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg font-medium"
            >
              <Download className="w-5 h-5" />
              Export to Excel
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-gray-700 mb-2">Filter by State</label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={stateFilter}
                onChange={(e) => {
                  setStateFilter(e.target.value);
                  setDistrictFilter('');
                }}
                className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All States</option>
                {states.map((state) => (
                  <option key={state.name} value={state.name}>{state.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Filter by District</label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                disabled={!stateFilter}
                className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="">{stateFilter ? 'All Districts' : 'Select state first'}</option>
                {districts.map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Filter by Type</label>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={instituteTypeFilter}
                onChange={(e) => setInstituteTypeFilter(e.target.value)}
                className="w-full pl-11 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Types</option>
                <option value="School">School</option>
                <option value="College">College</option>
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-200 w-full">
              <p className="text-gray-600">Total Institutions</p>
              <p className="text-blue-600">{institutions.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-lg border-0 overflow-hidden">
        {isLoading ? (
          <div className="text-center py-16">
            <svg className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-gray-600 font-medium">Loading institutions...</p>
          </div>
        ) : (
          <div className={`overflow-x-auto ${frozenColumns ? 'freeze-first-column' : ''}`}>
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className={`px-4 py-3 text-left text-gray-700 border-b ${frozenColumns ? 'sticky left-0 bg-gray-50 z-10' : ''}`}>
                    Institution Name
                  </th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Code</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Type</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Email</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Phone</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">District</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">State</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Students</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Status</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Created At</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {institutions.length > 0 ? (
                  institutions.map((institution) => (
                    <tr key={institution.id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className={`px-4 py-3 text-gray-900 ${frozenColumns ? 'sticky left-0 bg-white z-10' : ''}`}>
                        {institution.name}
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-mono text-sm">{institution.code}</td>
                      <td className="px-4 py-3 text-gray-700">{institution.institute_type}</td>
                      <td className="px-4 py-3 text-gray-700">{institution.email || '-'}</td>
                      <td className="px-4 py-3 text-gray-700">{institution.phone || '-'}</td>
                      <td className="px-4 py-3 text-gray-700">{institution.district}</td>
                      <td className="px-4 py-3 text-gray-700">{institution.state}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {institution.total_students || 0} / {institution.active_students || 0}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs ${
                          institution.is_active 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {institution.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {institution.created_at ? new Date(institution.created_at).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleViewAnalytics(institution.id)}
                          className="p-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
                          title="View Analytics"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-gray-500">
                      No institutions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Information */}
      {frozenColumns && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-800">
            <strong>Column Freeze Active:</strong> The Institution Name column is now frozen and will remain visible when scrolling horizontally.
          </p>
        </div>
      )}

      <style>{`
        .freeze-first-column table {
          position: relative;
        }
        .freeze-first-column td.sticky,
        .freeze-first-column th.sticky {
          position: sticky;
          box-shadow: 2px 0 5px rgba(0, 0, 0, 0.05);
        }
        .freeze-first-column tr:hover td.sticky {
          background-color: #f9fafb;
        }
      `}</style>

      {/* Analytics Modal */}
      {selectedInstituteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={closeModal}>
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col border-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/20 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-6 h-6" />
                <h2 className="text-2xl font-semibold">
                  Institute Analytics
                  {analytics?.institute && (
                    <span className="text-lg font-normal text-blue-100 ml-2">
                      - {analytics.institute.name}
                    </span>
                  )}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto flex-1 p-6">

          {isLoadingAnalytics ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <svg className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-gray-600 font-medium">Loading analytics...</p>
              </div>
            </div>
          ) : analyticsError ? (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle className="w-5 h-5" />
              <span>{analyticsError}</span>
            </div>
          ) : analytics ? (
            <div className="space-y-6">
              {/* Institute Info */}
              {analytics.institute && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <School className="w-5 h-5" />
                    Institute Information
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium">{analytics.institute.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Code</p>
                      <p className="font-medium font-mono">{analytics.institute.code}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Type</p>
                      <p className="font-medium">{analytics.institute.institute_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Location</p>
                      <p className="font-medium">{analytics.institute.district}, {analytics.institute.state}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    <p className="text-sm text-gray-600">Total Students</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {analytics.student_statistics?.total_students || 0}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Active: {analytics.student_statistics?.active_students || 0}
                  </p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <GraduationCap className="w-5 h-5 text-green-600" />
                    <p className="text-sm text-gray-600">Total Teachers</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {analytics.teacher_statistics?.total_teachers || 0}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Active: {analytics.teacher_statistics?.active_teachers || 0}
                  </p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                    <p className="text-sm text-gray-600">Avg Marks</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {analytics.student_statistics?.average_marks?.toFixed(1) || '0.0'}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Pass Rate: {analytics.student_statistics?.pass_percentage?.toFixed(1) || '0.0'}%
                  </p>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-5 h-5 text-orange-600" />
                    <p className="text-sm text-gray-600">Avg Attendance</p>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">
                    {analytics.student_statistics?.average_attendance?.toFixed(1) || '0.0'}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Teacher Ratio: 1:{analytics.ratios_and_rates?.teacher_student_ratio?.toFixed(1) || '0'}
                  </p>
                </div>
              </div>

              {/* Student Statistics */}
              {analytics.student_statistics && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Student Statistics
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Students</p>
                      <p className="text-xl font-semibold">{analytics.student_statistics.total_students || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Active Students</p>
                      <p className="text-xl font-semibold">{analytics.student_statistics.active_students || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Passed Students</p>
                      <p className="text-xl font-semibold">{analytics.student_statistics.total_passed_students || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Pass Percentage</p>
                      <p className="text-xl font-semibold">{analytics.student_statistics.pass_percentage?.toFixed(1) || '0.0'}%</p>
                    </div>
                  </div>
                  {analytics.student_statistics.gender_distribution && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Gender Distribution</p>
                      <div className="flex gap-4">
                        {Object.entries(analytics.student_statistics.gender_distribution).map(([gender, count]) => (
                          <div key={gender} className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">{gender}:</span>
                            <span className="font-semibold">{count as number}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {analytics.student_statistics.class_distribution && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Class Distribution</p>
                      <div className="flex flex-wrap gap-4">
                        {Object.entries(analytics.student_statistics.class_distribution).map(([classNum, count]) => (
                          <div key={classNum} className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">Class {classNum}:</span>
                            <span className="font-semibold">{count as number}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Teacher Statistics */}
              {analytics.teacher_statistics && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5" />
                    Teacher Statistics
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Teachers</p>
                      <p className="text-xl font-semibold">{analytics.teacher_statistics.total_teachers || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Active Teachers</p>
                      <p className="text-xl font-semibold">{analytics.teacher_statistics.active_teachers || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Avg Experience</p>
                      <p className="text-xl font-semibold">{analytics.teacher_statistics.average_experience_years?.toFixed(1) || '0.0'} years</p>
                    </div>
                  </div>
                  {analytics.teacher_statistics.gender_distribution && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Gender Distribution</p>
                      <div className="flex gap-4">
                        {Object.entries(analytics.teacher_statistics.gender_distribution).map(([gender, count]) => (
                          <div key={gender} className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">{gender}:</span>
                            <span className="font-semibold">{count as number}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {analytics.teacher_statistics.qualification_distribution && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Qualification Distribution</p>
                      <div className="flex flex-wrap gap-4">
                        {Object.entries(analytics.teacher_statistics.qualification_distribution).map(([qual, count]) => (
                          <div key={qual} className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">{qual}:</span>
                            <span className="font-semibold">{count as number}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Subject Analytics */}
              {analytics.subject_analytics && analytics.subject_analytics.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Subject Analytics
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Subject</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Code</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Avg Score</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Pass Rate</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Total Exams</th>
                          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Score Range</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {analytics.subject_analytics.map((subject) => (
                          <tr key={subject.subject_id}>
                            <td className="px-4 py-2 text-sm font-medium">{subject.subject_name}</td>
                            <td className="px-4 py-2 text-sm text-gray-600 font-mono">{subject.subject_code}</td>
                            <td className="px-4 py-2 text-sm">{subject.average_score?.toFixed(1) || '0.0'}%</td>
                            <td className="px-4 py-2 text-sm">{subject.pass_rate?.toFixed(1) || '0.0'}%</td>
                            <td className="px-4 py-2 text-sm">{subject.total_exams || 0}</td>
                            <td className="px-4 py-2 text-sm text-gray-600">
                              {subject.min_score || 0} - {subject.max_score || 0}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Attendance Statistics */}
              {analytics.attendance_statistics && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Attendance Statistics
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Records</p>
                      <p className="text-xl font-semibold">{analytics.attendance_statistics.total_attendance_records || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Present</p>
                      <p className="text-xl font-semibold text-green-600">{analytics.attendance_statistics.present_count || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Absent</p>
                      <p className="text-xl font-semibold text-red-600">{analytics.attendance_statistics.absent_count || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Overall %</p>
                      <p className="text-xl font-semibold">{analytics.attendance_statistics.overall_attendance_percentage?.toFixed(1) || '0.0'}%</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Marks Statistics */}
              {analytics.marks_statistics && (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Marks Statistics
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Exams</p>
                      <p className="text-xl font-semibold">{analytics.marks_statistics.total_exams || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Passed</p>
                      <p className="text-xl font-semibold text-green-600">{analytics.marks_statistics.passed_exams || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Failed</p>
                      <p className="text-xl font-semibold text-red-600">{analytics.marks_statistics.failed_exams || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Pass Rate</p>
                      <p className="text-xl font-semibold">{analytics.marks_statistics.pass_rate?.toFixed(1) || '0.0'}%</p>
                    </div>
                  </div>
                  {analytics.marks_statistics.grade_distribution && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Grade Distribution</p>
                      <div className="flex flex-wrap gap-4">
                        {Object.entries(analytics.marks_statistics.grade_distribution).map(([grade, count]) => (
                          <div key={grade} className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">{grade}:</span>
                            <span className="font-semibold">{count as number}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {analytics.generated_at && (
                <div className="text-xs text-gray-500 text-center pt-4 border-t">
                  Generated at: {new Date(analytics.generated_at).toLocaleString()}
                </div>
              )}
            </div>
          ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
