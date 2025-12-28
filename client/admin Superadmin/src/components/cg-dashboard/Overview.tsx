import { useState, useEffect } from 'react';
import { MetricCard } from './MetricCard';
import { MapPin, Users, TrendingUp, Building2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { apiService } from '../../services/api';

interface OverviewProps {
  region: string;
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

export function Overview({ region }: OverviewProps) {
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
      <div className="max-w-7xl mx-auto space-y-6">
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
      <div className="max-w-7xl mx-auto space-y-6">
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

  const metrics = [
    { 
      title: 'Total Districts', 
      value: dashboardData.total_districts.toString(), 
      icon: MapPin, 
      trend: 'Active districts', 
      trendUp: true 
    },
    { 
      title: 'Total Students', 
      value: dashboardData.student_statistics.total_students.toLocaleString(), 
      icon: Users, 
      trend: `${dashboardData.student_statistics.active_students.toLocaleString()} active`, 
      trendUp: true 
    },
    { 
      title: 'Literacy Rate', 
      value: `${dashboardData.literacy_rate.toFixed(1)}%`, 
      icon: TrendingUp, 
      trend: 'State average', 
      trendUp: true 
    },
    { 
      title: 'My Institutions', 
      value: dashboardData.total_institutions.toString(), 
      icon: Building2,
      trend: `${dashboardData.total_schools} schools, ${dashboardData.total_colleges} colleges`
    },
  ];

  const subjectPerformance = dashboardData.subject_analytics.map(subject => ({
    subject: subject.subject_name,
    score: subject.average_score
  }));

  // Map class distribution to enrollment levels
  const enrollmentData = [
    { level: 'Primary', students: dashboardData.student_statistics.class_distribution['8th'] || 0, color: '#2563eb' },
    { level: 'Middle', students: dashboardData.student_statistics.class_distribution['9th'] || 0, color: '#3b82f6' },
    { level: 'Secondary', students: dashboardData.student_statistics.class_distribution['10th'] || 0, color: '#60a5fa' },
    { level: 'Higher Secondary', students: (dashboardData.student_statistics.class_distribution['11th'] || 0) + (dashboardData.student_statistics.class_distribution['12th'] || 0), color: '#93c5fd' },
  ];

  // Helper function to format time ago
  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Dashboard Overview - {region}</h2>
        <p className="text-gray-600">Comprehensive view of educational metrics and performance</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Subject Performance Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="mb-6">
            <h3 className="text-gray-900 mb-1">Subject Performance</h3>
            <p className="text-sm text-gray-600">Average scores across key subjects (0-100)</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis 
                dataKey="subject" 
                tick={{ fontSize: 12 }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px' 
                }}
              />
              <Bar dataKey="score" fill="#2563eb" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Enrollment Distribution Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="mb-6">
            <h3 className="text-gray-900 mb-1">Student Enrollment by Level</h3>
            <p className="text-sm text-gray-600">Distribution across education levels</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={enrollmentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ level, percent }) => `${level} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="students"
              >
                {enrollmentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px' 
                }}
                formatter={(value: number) => value.toLocaleString()}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Institutes */}
      {dashboardData.recent_institutes && dashboardData.recent_institutes.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Recent Institutes</h3>
          <div className="space-y-4">
            {dashboardData.recent_institutes.slice(0, 5).map((institute: any, index: number) => {
              const createdDate = new Date(institute.created_at);
              const timeAgo = getTimeAgo(createdDate);
              return (
                <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm text-gray-900">{institute.name}</p>
                    <p className="text-xs text-gray-500">{institute.district} • {institute.type}</p>
                  </div>
                  <span className="text-xs text-gray-400">{timeAgo}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
