import { useState, useEffect } from 'react';
import { FileText, Download, TrendingUp, Users, Award, Calendar, Upload, X, Loader2, AlertCircle } from 'lucide-react';
import { getMyStateSchemes } from '../services/schemesService';
import { getStudents } from '../services/studentService';
import { getTeachersByInstitute } from '../services/teacherService';
import { useAuth } from '../contexts/AuthContext';

const reportCards = [
  {
    id: 1,
    title: 'Student Performance Report',
    description: 'Comprehensive academic performance analysis of all students',
    icon: Award,
    color: 'blue',
    lastUpdated: '2 hours ago',
    formats: ['PDF', 'Excel']
  },
  {
    id: 2,
    title: 'Teacher Performance Report',
    description: 'Faculty evaluation and teaching effectiveness metrics',
    icon: Users,
    color: 'green',
    lastUpdated: '5 hours ago',
    formats: ['PDF', 'Excel']
  },
  {
    id: 3,
    title: 'Department-wise Report',
    description: 'Department performance, resources, and statistics',
    icon: TrendingUp,
    color: 'purple',
    lastUpdated: '1 day ago',
    formats: ['PDF', 'Excel']
  },
  {
    id: 4,
    title: 'Attendance Report',
    description: 'Monthly attendance records and trends analysis',
    icon: Calendar,
    color: 'orange',
    lastUpdated: '3 hours ago',
    formats: ['PDF', 'Excel']
  },
  {
    id: 5,
    title: 'Enrollment Report',
    description: 'Student enrollment trends and projections',
    icon: Users,
    color: 'pink',
    lastUpdated: '1 day ago',
    formats: ['PDF', 'Excel']
  },
  {
    id: 6,
    title: 'Financial Report',
    description: 'Fee collection and financial status overview',
    icon: FileText,
    color: 'indigo',
    lastUpdated: '2 days ago',
    formats: ['PDF', 'Excel']
  },
];

const colorClasses = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'bg-blue-500' },
  green: { bg: 'bg-green-50', text: 'text-green-600', icon: 'bg-green-500' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'bg-purple-500' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', icon: 'bg-orange-500' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-600', icon: 'bg-pink-500' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'bg-indigo-500' },
};

interface ReportsProps {
  role: 'school' | 'institution';
}

export function Reports({ role }: ReportsProps) {
  const { user } = useAuth();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalSchemes: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [schemesData, studentsData, teachersData] = await Promise.all([
        getMyStateSchemes({ limit: 10 }),
        getStudents({ limit: 1000 }),
        user?.institute_data?.id ? getTeachersByInstitute(user.institute_data.id) : Promise.resolve([]),
      ]);

      setSchemes(Array.isArray(schemesData) ? schemesData : []);
      setStats({
        totalStudents: Array.isArray(studentsData) ? studentsData.length : 0,
        totalTeachers: Array.isArray(teachersData) ? teachersData.length : 0,
        totalSchemes: Array.isArray(schemesData) ? schemesData.length : 0,
      });
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to fetch data');
      console.error('Error fetching reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = () => {
    if (uploadedFile) {
      console.log('Uploading file:', uploadedFile.name);
      setShowUploadModal(false);
      setUploadedFile(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-800 mb-2">Reports</h1>
          <p className="text-gray-600">Generate and download comprehensive reports</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 active:bg-blue-700 active:scale-95 transition shadow-lg"
          >
            <Upload size={20} />
            Upload CSV Data
          </button>
          <select className="px-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm">
            <option>This Month</option>
            <option>Last Month</option>
            <option>This Quarter</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportCards.map((report) => {
          const Icon = report.icon;
          const colors = colorClasses[report.color as keyof typeof colorClasses];
          
          return (
            <div
              key={report.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 ${colors.bg} rounded-xl`}>
                  <Icon size={24} className={colors.text} />
                </div>
                <span className="text-xs text-gray-500">{report.lastUpdated}</span>
              </div>

              <h3 className="text-gray-800 mb-2">{report.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{report.description}</p>

              <div className="flex gap-2 mb-4">
                {report.formats.map((format) => (
                  <span
                    key={format}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-lg"
                  >
                    {format}
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <button className="flex-1 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 active:bg-gray-200 active:scale-95 transition text-sm">
                  Preview
                </button>
                <button className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 ${colors.bg} ${colors.text} rounded-lg hover:opacity-80 active:scale-95 transition text-sm`}>
                  <Download size={16} />
                  Download
                </button>
              </div>
            </div>
          );
        })}
      </div>


      {/* Custom Report Generator */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-gray-800 mb-4">Generate Custom Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <select className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Report Type</option>
            <option>Performance</option>
            <option>Attendance</option>
            <option>Financial</option>
            <option>Department</option>
          </select>

          <select className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Time Period</option>
            <option>Last Week</option>
            <option>Last Month</option>
            <option>Last Quarter</option>
            <option>Last Year</option>
          </select>

          <select className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Format</option>
            <option>PDF</option>
            <option>Excel</option>
            <option>CSV</option>
          </select>

          <button className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 active:bg-blue-700 active:scale-95 transition flex items-center justify-center gap-2">
            <FileText size={20} />
            Generate Report
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Quick Stats */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Students</p>
              <Users size={20} className="text-blue-600" />
            </div>
            <p className="text-gray-800">{stats.totalStudents.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Enrolled students</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Teachers</p>
              <Users size={20} className="text-green-600" />
            </div>
            <p className="text-gray-800">{stats.totalTeachers.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Faculty members</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Available Schemes</p>
              <Award size={20} className="text-purple-600" />
            </div>
            <p className="text-gray-800">{stats.totalSchemes.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Scholarship schemes</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Institute Code</p>
              <FileText size={20} className="text-orange-600" />
            </div>
            <p className="text-gray-800">{user?.institute_data?.code || 'N/A'}</p>
            <p className="text-xs text-gray-500 mt-1">Your institute</p>
          </div>
        </div>
      )}

      {/* Schemes Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-gray-800">Scholarship Schemes</h3>
          <p className="text-sm text-gray-600 mt-1">Available scholarship and financial aid schemes</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-blue-500" size={32} />
          </div>
        ) : schemes.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No schemes available
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Scheme Name</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Level</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {schemes.slice(0, 10).map((scheme) => (
                  <tr key={scheme.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm text-gray-900">{scheme.name || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{scheme.level || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{scheme.category || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                        scheme.is_active !== false 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {scheme.is_active !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 active:bg-blue-200 active:scale-95 transition text-sm">
                          View Details
                        </button>
                        <button className="px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 active:bg-gray-200 active:scale-95 transition text-sm">
                          Export
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload CSV Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-gray-800">Upload CSV Data</h2>
              <button 
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadedFile(null);
                }} 
                className="p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Select CSV File</label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 transition">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="csv-upload"
                  />
                  <label htmlFor="csv-upload" className="cursor-pointer">
                    <Upload size={48} className="mx-auto text-gray-400 mb-3" />
                    {uploadedFile ? (
                      <div>
                        <p className="text-sm text-gray-800 mb-1">{uploadedFile.name}</p>
                        <p className="text-xs text-gray-500">Click to change file</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-800 mb-1">Click to upload CSV file</p>
                        <p className="text-xs text-gray-500">or drag and drop</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-blue-900 mb-2">CSV Format Requirements:</p>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>• First row should contain column headers</li>
                  <li>• Use comma (,) as delimiter</li>
                  <li>• UTF-8 encoding recommended</li>
                  <li>• Maximum file size: 10MB</li>
                </ul>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false);
                    setUploadedFile(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 active:bg-gray-100 active:scale-95 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUploadSubmit}
                  disabled={!uploadedFile}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 active:bg-blue-700 active:scale-95 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Upload Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}