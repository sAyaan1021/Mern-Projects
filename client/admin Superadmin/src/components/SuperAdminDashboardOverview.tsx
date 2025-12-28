import { useState, useEffect } from 'react';
import { School, TrendingUp, Download, Building, Users, Loader2, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import * as XLSX from 'xlsx';
import { apiService } from '../services/api';

export default function SuperAdminDashboardOverview() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.getIndiaDashboard();
      setDashboardData(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to load dashboard');
      console.error('Dashboard API error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-3 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-600" />
        <div>
          <p className="text-red-800 font-semibold">Error loading dashboard</p>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No dashboard data available</p>
      </div>
    );
  }

  const totalStats = {
    totalStates: dashboardData.total_states || 0,
    avgAser: dashboardData.student_statistics?.average_marks?.toFixed(2) || '0',
    avgGer: dashboardData.national_enrollment_rate?.toFixed(2) || '0',
    totalInstitutions: dashboardData.total_institutions || 0,
    totalStudents: dashboardData.student_statistics?.total_students || 0,
    avgLiteracy: dashboardData.national_literacy_rate?.toFixed(2) || '0',
  };

  // Top 5 states by marks
  const topStatesByAser = (dashboardData.top_states_by_marks || []).slice(0, 5).map((s: any) => ({
    name: s.state,
    aser: s.average_marks || 0
  }));

  // Top 5 states by attendance (using as GER proxy)
  const topStatesByGer = (dashboardData.top_states_by_attendance || []).slice(0, 5).map((s: any) => ({
    name: s.state,
    ger: s.average_attendance || 0
  }));

  // Top 5 states by pass rate (using as literacy proxy)
  const topStatesByLiteracy = (dashboardData.top_states_by_pass_rate || []).slice(0, 5).map((s: any) => ({
    name: s.state,
    literacy: s.average_pass_percentage || 0
  }));

  // Top 5 states by students
  const topStatesByStudents = (dashboardData.top_states_by_students || []).slice(0, 5).map((s: any) => ({
    name: s.state,
    students: (s.total_students / 1000000).toFixed(2)
  }));

  // Institution type distribution
  const institutionTypeData = (dashboardData.institute_statistics?.institute_type_breakdown || []).map((item: any) => ({
    type: item.type,
    count: item.total_institutions || 0,
    value: dashboardData.total_institutions > 0 
      ? ((item.total_institutions / dashboardData.total_institutions) * 100).toFixed(1)
      : 0
  }));

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handleExportExcel = () => {
    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Summary Statistics Sheet
    const summaryData = [
      ['Export Date', new Date().toISOString()],
      [''],
      ['Overall Statistics'],
      ['Total States', totalStats.totalStates],
      ['Average Marks', totalStats.avgAser + '%'],
      ['National Enrollment Rate', totalStats.avgGer + '%'],
      ['Total Institutions', totalStats.totalInstitutions],
      ['Total Students', totalStats.totalStudents],
      ['National Literacy Rate', totalStats.avgLiteracy + '%'],
    ];
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

    // Top States by Marks Sheet
    const aserSheet = XLSX.utils.json_to_sheet(topStatesByAser);
    XLSX.utils.book_append_sheet(wb, aserSheet, 'Top States Marks');

    // Top States by Attendance Sheet
    const gerSheet = XLSX.utils.json_to_sheet(topStatesByGer);
    XLSX.utils.book_append_sheet(wb, gerSheet, 'Top States Attendance');

    // All States Data Sheet
    const statesData = (dashboardData.state_breakdown || []).map((s: any) => ({
      'State Name': s.state,
      'Total Districts': s.total_districts || 0,
      'Total Institutions': s.total_institutions || 0,
      'Total Students': s.total_students || 0,
      'Average Marks': (s.average_marks || 0).toFixed(2) + '%',
      'Average Attendance': (s.average_attendance || 0).toFixed(2) + '%',
      'Pass Percentage': (s.average_pass_percentage || 0).toFixed(2) + '%',
    }));
    const statesSheet = XLSX.utils.json_to_sheet(statesData);
    XLSX.utils.book_append_sheet(wb, statesSheet, 'All States');

    // Write file
    XLSX.writeFile(wb, `super-admin-overview-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-600">Comprehensive education statistics across India</p>
        </div>
        <button
          onClick={handleExportExcel}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download className="w-5 h-5" />
          Export Overview
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <School className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-600">Avg Marks</p>
              <p className="text-gray-900">{totalStats.avgAser}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-600">Enrollment Rate</p>
              <p className="text-gray-900">{totalStats.avgGer}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Building className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-600">Total Institutions</p>
              <p className="text-gray-900">{totalStats.totalInstitutions.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-gray-600">Total Students</p>
              <p className="text-gray-900">{totalStats.totalStudents.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top States by ASER Score */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Top 5 States by Average Marks</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topStatesByAser}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="aser" fill="#10b981" name="Average Marks (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top States by GER */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Top 5 States by Attendance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topStatesByGer}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="ger" fill="#3b82f6" name="Average Attendance (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top States by Literacy */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Top 5 States by Literacy Rate</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topStatesByLiteracy}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="literacy" fill="#8b5cf6" name="Literacy Rate (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top States by Students */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Top 5 States by Student Enrollment</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topStatesByStudents}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="students" fill="#f59e0b" name="Students (Millions)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Institution Types Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2">
          <h3 className="text-gray-900 mb-4">Institution Types Distribution</h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={institutionTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ type, value }) => `${type}: ${value}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {institutionTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Legend Table */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {institutionTypeData.map((item, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <div>
                  <p className="text-gray-900">{item.type}</p>
                  <p className="text-gray-600">{item.count.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
