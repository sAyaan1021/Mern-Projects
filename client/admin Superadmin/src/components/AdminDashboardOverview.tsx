import React, { useState, useEffect } from 'react';
import { User } from '../contexts/AuthContext';
import { BarChart3, Users, School, TrendingUp, Building2, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface AdminDashboardOverviewProps {
  user: User;
  permissions: {
    canViewAnalytics: boolean;
    canExportData: boolean;
    canManageStates: boolean;
    canUploadData: boolean;
  };
}

interface DashboardData {
  state: string;
  generated_at: string;
  total_districts: number;
  total_institutions: number;
  total_schools: number;
  total_colleges: number;
  literacy_rate: number;
  student_statistics: {
    total_students: number;
    active_students: number;
    average_marks: number;
    average_attendance: number;
    gender_distribution: { [key: string]: number };
    class_distribution: { [key: string]: number };
  };
  teacher_statistics: {
    total_teachers: number;
    active_teachers: number;
    average_experience_years: number;
    teacher_student_ratio: number;
  };
  subject_analytics: Array<{
    subject_id: number;
    subject_name: string;
    subject_code: string;
    average_score: number;
  }>;
  attendance_statistics: {
    overall_attendance_percentage: number;
  };
  marks_statistics: {
    average_percentage: number;
    pass_rate: number;
  };
  recent_institutes?: Array<{
    id: number;
    name: string;
    code: string;
    district: string;
    type: string;
    created_at: string;
  }>;
}

export default function AdminDashboardOverview({ user, permissions }: AdminDashboardOverviewProps) {
  const { user: authUser } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.getDashboard();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
      console.error('Dashboard API error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const subjectData = dashboardData ? dashboardData.subject_analytics.map(subject => ({
    name: subject.subject_name,
    score: subject.average_score
  })) : [];

  // Map class distribution to enrollment levels
  const enrollmentData = dashboardData ? [
    { name: 'Primary', students: (dashboardData.student_statistics.class_distribution['8th'] || 0) / 1000000 },
    { name: 'Middle', students: (dashboardData.student_statistics.class_distribution['9th'] || 0) / 1000000 },
    { name: 'Secondary', students: (dashboardData.student_statistics.class_distribution['10th'] || 0) / 1000000 },
    { name: 'Higher Secondary', students: ((dashboardData.student_statistics.class_distribution['11th'] || 0) + (dashboardData.student_statistics.class_distribution['12th'] || 0)) / 1000000 },
  ] : [];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handleExport = () => {
    if (!permissions.canExportData) {
      alert('You do not have permission to export data');
      return;
    }

    if (!dashboardData) return;

      const data = {
        exportDate: new Date().toISOString(),
        admin: {
          username: user.username,
          email: user.email,
          state: dashboardData.state
        },
        dashboardData,
        institutionCount: dashboardData.total_institutions
      };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dashboardData.state}-admin-overview-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        <p className="font-semibold">Error loading dashboard</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-gray-600">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900">Dashboard Overview - {dashboardData.state}</h2>
          <p className="text-gray-600">Your state's education statistics and managed institutions</p>
        </div>
        {permissions.canExportData && (
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-5 h-5" />
            Export Overview
          </button>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <School className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-600">Total Schools</p>
              <p className="text-gray-900">{dashboardData.total_schools.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-600">Total Students</p>
              <p className="text-gray-900">{dashboardData.student_statistics.total_students.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-600">Literacy Rate</p>
              <p className="text-gray-900">{dashboardData.literacy_rate.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-gray-600">Total Institutions</p>
              <p className="text-gray-900">{dashboardData.total_institutions.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      {permissions.canViewAnalytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Subject Performance */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-gray-900 mb-4">Subject Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="score" fill="#3b82f6" name="Score (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Enrollment Distribution */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-gray-900 mb-4">Student Enrollment by Level</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={enrollmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, students }) => `${name}: ${students}M`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="students"
                >
                  {enrollmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Permissions Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Your Permissions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`p-4 rounded-lg border-2 ${permissions.canViewAnalytics ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'}`}>
            <BarChart3 className={`w-6 h-6 mb-2 ${permissions.canViewAnalytics ? 'text-green-600' : 'text-gray-400'}`} />
            <p className="text-gray-700">View Analytics</p>
            <p className={`text-sm ${permissions.canViewAnalytics ? 'text-green-600' : 'text-gray-500'}`}>
              {permissions.canViewAnalytics ? 'Granted' : 'Denied'}
            </p>
          </div>
          <div className={`p-4 rounded-lg border-2 ${permissions.canExportData ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'}`}>
            <Download className={`w-6 h-6 mb-2 ${permissions.canExportData ? 'text-green-600' : 'text-gray-400'}`} />
            <p className="text-gray-700">Export Data</p>
            <p className={`text-sm ${permissions.canExportData ? 'text-green-600' : 'text-gray-500'}`}>
              {permissions.canExportData ? 'Granted' : 'Denied'}
            </p>
          </div>
          <div className={`p-4 rounded-lg border-2 ${permissions.canManageStates ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'}`}>
            <School className={`w-6 h-6 mb-2 ${permissions.canManageStates ? 'text-green-600' : 'text-gray-400'}`} />
            <p className="text-gray-700">Manage States</p>
            <p className={`text-sm ${permissions.canManageStates ? 'text-green-600' : 'text-gray-500'}`}>
              {permissions.canManageStates ? 'Granted' : 'Denied'}
            </p>
          </div>
          <div className={`p-4 rounded-lg border-2 ${permissions.canUploadData ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'}`}>
            <Users className={`w-6 h-6 mb-2 ${permissions.canUploadData ? 'text-green-600' : 'text-gray-400'}`} />
            <p className="text-gray-700">Upload Data</p>
            <p className={`text-sm ${permissions.canUploadData ? 'text-green-600' : 'text-gray-500'}`}>
              {permissions.canUploadData ? 'Granted' : 'Denied'}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Institutions */}
      {dashboardData.recent_institutes && dashboardData.recent_institutes.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Recently Added Institutions</h3>
          <div className="space-y-3">
            {dashboardData.recent_institutes.slice(0, 5).map((institute) => {
              const createdDate = new Date(institute.created_at);
              return (
                <div key={institute.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-gray-900">{institute.name}</p>
                    <p className="text-gray-600">
                      {institute.district} • {institute.type} • Code: {institute.code}
                    </p>
                  </div>
                  <span className="text-gray-500">{createdDate.toLocaleDateString()}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
