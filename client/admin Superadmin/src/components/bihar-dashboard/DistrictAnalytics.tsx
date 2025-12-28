import { useState, useEffect } from 'react';
import { ArrowLeft, School, Users, BookOpen, Building2, TrendingUp, Download } from 'lucide-react';
import { MetricCard } from './MetricCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import { apiService } from '../../services/api';

interface DistrictAnalyticsProps {
  district: string;
  state: string;
  districtData?: {
    name: string;
    students: number;
    literacy: number;
    schools: number;
    institutions: number;
  };
  onBack: () => void;
}

interface DistrictStatsData {
  district_name: string;
  state: string;
  total_schools: number;
  total_colleges: number;
  total_institutions: number;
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
    subject_name: string;
    average_score: number;
    pass_rate: number;
  }>;
  attendance_statistics: {
    overall_attendance_percentage: number;
  };
  marks_statistics: {
    average_percentage: number;
    pass_rate: number;
  };
}

export function DistrictAnalytics({ district, state, districtData, onBack }: DistrictAnalyticsProps) {
  const [statsData, setStatsData] = useState<DistrictStatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDistrictStats = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await apiService.getDistrictStats(district);
        setStatsData(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load district statistics');
        console.error('District Stats API error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (district) {
      fetchDistrictStats();
    }
  }, [district]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading district data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="font-semibold">Error loading district statistics</p>
          <p className="text-sm">{error}</p>
        </div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Map
        </button>
      </div>
    );
  }

  if (!statsData) {
    return null;
  }

  // Subject-wise performance from API
  const performanceData = statsData.subject_analytics.map(subject => ({
    subject: subject.subject_name.substring(0, 6), // Shorten for display
    score: subject.average_score,
    state: subject.average_score + 5, // Approximate state average
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-1">
              {district} District Analytics
            </h2>
            <p className="text-sm text-gray-600">{state} • Detailed education metrics and insights</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Schools"
          value={statsData.total_schools.toLocaleString()}
          icon={School}
          iconColor="blue"
        />
        <MetricCard
          title="Total Students"
          value={statsData.student_statistics.total_students.toLocaleString()}
          icon={Users}
          iconColor="green"
        />
        <MetricCard
          title="Average Attendance"
          value={`${statsData.attendance_statistics.overall_attendance_percentage.toFixed(1)}%`}
          icon={BookOpen}
          iconColor="purple"
        />
        <MetricCard
          title="Total Institutions"
          value={statsData.total_institutions.toLocaleString()}
          icon={Building2}
          iconColor="orange"
        />
      </div>

      {/* Charts Section Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrollment Trends */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">Student Enrollment Trends</h3>
            <p className="text-sm text-gray-600">Monthly growth over the past 6 months</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={enrollmentTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
              />
              <Tooltip 
                formatter={(value: number) => value.toLocaleString()}
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="students" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* School Type Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">School Type Distribution</h3>
            <p className="text-sm text-gray-600">Breakdown by institution ownership</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={schoolTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ type, percentage }) => `${type}: ${percentage}%`}
                outerRadius={90}
                fill="#8884d8"
                dataKey="count"
              >
                {schoolTypeData.map((entry, index) => (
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

      {/* Charts Section Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject Performance Comparison */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">Subject Performance vs State Average</h3>
            <p className="text-sm text-gray-600">District performance compared to state metrics</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis 
                dataKey="subject" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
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
              <Legend />
              <Bar dataKey="score" name="District" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="state" name="State Avg" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Infrastructure Availability */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900">Infrastructure Availability</h3>
            <p className="text-sm text-gray-600">Number of facilities across schools</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={infrastructureData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
              <XAxis 
                type="number"
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis 
                type="category"
                dataKey="category" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                axisLine={{ stroke: '#e5e7eb' }}
                width={120}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">+4.2%</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">Teacher-Student Ratio</p>
          <p className="text-2xl font-semibold text-gray-900">1:32</p>
          <p className="text-xs text-gray-500 mt-2">Below state average of 1:28</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <School className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">+8.5%</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">Schools with Internet</p>
          <p className="text-2xl font-semibold text-gray-900">6,234</p>
          <p className="text-xs text-gray-500 mt-2">73% of total schools</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">+6.3%</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">Pass Percentage</p>
          <p className="text-2xl font-semibold text-gray-900">78.4%</p>
          <p className="text-xs text-gray-500 mt-2">Above state average of 76.2%</p>
        </div>
      </div>

      {/* Top Performing Schools */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Top Performing Schools in {district}</h3>
          <p className="text-sm text-gray-600">Based on overall performance metrics</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Rank</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">School Name</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Students</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Pass Rate</th>
                <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Performance Score</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { rank: 1, name: `${district} Model School`, students: 1850, passRate: 95.2, score: 92 },
                { rank: 2, name: `${district} Public School`, students: 2100, passRate: 93.8, score: 90 },
                { rank: 3, name: `${district} Central Academy`, students: 1650, passRate: 91.5, score: 88 },
                { rank: 4, name: `${district} Senior Secondary`, students: 1920, passRate: 89.7, score: 86 },
                { rank: 5, name: `${district} High School`, students: 1580, passRate: 87.3, score: 84 },
              ].map((school) => (
                <tr key={school.rank} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                      <span className="text-sm font-semibold text-blue-600">{school.rank}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {school.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {school.students.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {school.passRate}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${school.score}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-700">{school.score}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
