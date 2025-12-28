import { useState, useEffect } from 'react';
import { School, Users, BookOpen, Building2, Download, MapPin } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { apiService } from '../../services/api';

interface OverviewProps {
  selectedState: string;
}

interface DashboardData {
  state: string;
  total_districts: number;
  total_institutions: number;
  total_schools: number;
  total_colleges: number;
  literacy_rate: number;
  student_statistics: {
    total_students: number;
    active_students: number;
    average_marks: number;
    class_distribution: { [key: string]: number };
  };
  teacher_statistics: {
    total_teachers: number;
    teacher_student_ratio: number;
  };
  subject_analytics: Array<{
    subject_name: string;
    average_score: number;
  }>;
}

export function Overview({ selectedState }: OverviewProps) {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="font-semibold">Error loading dashboard</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  const subjectPerformance = dashboardData.subject_analytics.map(subject => ({
    subject: subject.subject_name,
    score: subject.average_score
  }));

  // Calculate enrollment percentages
  const totalEnrollment = Object.values(dashboardData.student_statistics.class_distribution).reduce((a, b) => a + b, 0);
  const enrollmentData = [
    { 
      level: 'Primary', 
      students: dashboardData.student_statistics.class_distribution['8th'] || 0, 
      percentage: totalEnrollment > 0 ? Math.round(((dashboardData.student_statistics.class_distribution['8th'] || 0) / totalEnrollment) * 100) : 0
    },
    { 
      level: 'Middle', 
      students: dashboardData.student_statistics.class_distribution['9th'] || 0, 
      percentage: totalEnrollment > 0 ? Math.round(((dashboardData.student_statistics.class_distribution['9th'] || 0) / totalEnrollment) * 100) : 0
    },
    { 
      level: 'Secondary', 
      students: dashboardData.student_statistics.class_distribution['10th'] || 0, 
      percentage: totalEnrollment > 0 ? Math.round(((dashboardData.student_statistics.class_distribution['10th'] || 0) / totalEnrollment) * 100) : 0
    },
    { 
      level: 'Higher Secondary', 
      students: (dashboardData.student_statistics.class_distribution['11th'] || 0) + (dashboardData.student_statistics.class_distribution['12th'] || 0), 
      percentage: totalEnrollment > 0 ? Math.round((((dashboardData.student_statistics.class_distribution['11th'] || 0) + (dashboardData.student_statistics.class_distribution['12th'] || 0)) / totalEnrollment) * 100) : 0
    },
  ];

  const COLORS = ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">Dashboard Overview - {selectedState}</h2>
          <p className="text-sm text-gray-600">Your state's education statistics and managed institutions</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4" />
          Export Overview
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Districts"
          value={dashboardData.total_districts.toString()}
          icon={MapPin}
          iconColor="blue"
        />
        <MetricCard
          title="Total Students"
          value={dashboardData.student_statistics.total_students.toLocaleString('en-IN')}
          icon={Users}
          iconColor="green"
        />
        <MetricCard
          title="Literacy Rate"
          value={`${dashboardData.literacy_rate.toFixed(1)}%`}
          icon={BookOpen}
          iconColor="purple"
        />
        <MetricCard
          title="My Institutions"
          value={dashboardData.total_institutions.toString()}
          icon={Building2}
          iconColor="orange"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject Performance Bar Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">Subject Performance</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis 
                dataKey="subject" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                angle={-15}
                textAnchor="end"
                height={80}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis 
                domain={[0, 100]} 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Student Enrollment Pie Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">Student Enrollment by Level</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={enrollmentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ level, percentage }) => `${level}: ${percentage}%`}
                outerRadius={90}
                fill="#8884d8"
                dataKey="students"
              >
                {enrollmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => value.toLocaleString()}
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Teacher-Student Ratio</p>
              <p className="text-xl font-semibold text-gray-900">1:{Math.round(dashboardData.teacher_statistics.teacher_student_ratio)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <School className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Schools with Digital Access</p>
              <p className="text-xl font-semibold text-gray-900">8,945</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Programs</p>
              <p className="text-xl font-semibold text-gray-900">147</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}