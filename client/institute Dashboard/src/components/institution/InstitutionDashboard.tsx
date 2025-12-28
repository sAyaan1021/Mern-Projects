import React, { useState, useEffect } from 'react';
import { Users, UserCheck, Building2, BookOpen, TrendingUp, Award, Loader2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { getStudents } from '../../services/studentService';
import { getTeachersByInstitute } from '../../services/teacherService';
import { getSubjects } from '../../services/subjectService';

export function InstitutionDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalSubjects: 0,
    activeStudents: 0,
  });
  const [enrollmentData, setEnrollmentData] = useState([
    { month: 'Jan', students: 0 },
    { month: 'Feb', students: 0 },
    { month: 'Mar', students: 0 },
    { month: 'Apr', students: 0 },
    { month: 'May', students: 0 },
    { month: 'Jun', students: 0 },
  ]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const instituteId = user?.institute_data?.id;

        if (!instituteId) {
          setLoading(false);
          return;
        }

        // Fetch all data in parallel
        const [studentsRes, teachersRes, subjectsRes] = await Promise.all([
          getStudents({ limit: 1000 }),
          getTeachersByInstitute(instituteId),
          getSubjects(),
        ]);

        const students = Array.isArray(studentsRes) ? studentsRes : [];
        const teachers = Array.isArray(teachersRes) ? teachersRes : [];
        const subjects = Array.isArray(subjectsRes) ? subjectsRes : [];

        const activeStudents = students.filter((s: any) => s.is_active !== false).length;

        setStats({
          totalStudents: students.length,
          totalTeachers: teachers.length,
          totalSubjects: subjects.length,
          activeStudents,
        });

        // Generate enrollment trend (mock data based on current count)
        const baseCount = students.length;
        const trend = Array.from({ length: 6 }, (_, i) => ({
          month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
          students: Math.max(0, baseCount - (5 - i) * 10),
        }));
        setEnrollmentData(trend);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.institute_data?.id) {
      fetchDashboardData();
    }
  }, [user]);

  const statsCards = [
    { id: 1, title: 'Total Students', value: stats.totalStudents.toLocaleString(), icon: Users, color: 'blue', change: `${stats.activeStudents} active` },
    { id: 2, title: 'Total Teachers', value: stats.totalTeachers.toLocaleString(), icon: UserCheck, color: 'green', change: 'All active' },
    { id: 3, title: 'Subjects', value: stats.totalSubjects.toLocaleString(), icon: BookOpen, color: 'purple', change: 'Available' },
    { id: 4, title: 'Active Students', value: stats.activeStudents.toLocaleString(), icon: TrendingUp, color: 'orange', change: `${Math.round((stats.activeStudents / Math.max(stats.totalStudents, 1)) * 100)}%` },
  ];

  const workloadData = [
    { name: 'Mathematics', hours: 42 },
    { name: 'Science', hours: 38 },
    { name: 'English', hours: 35 },
    { name: 'Social', hours: 30 },
  ];

  const rankingData = [
    { year: '2020', ranking: 78 },
    { year: '2021', ranking: 65 },
    { year: '2022', ranking: 58 },
    { year: '2023', ranking: 52 },
    { year: '2024', ranking: 48 },
    { year: '2025', ranking: 45 },
  ];
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-blue-500" size={32} />
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-800 mb-2">Dashboard Overview</h1>
          <p className="text-gray-600">
            Welcome back{user?.institute_data?.name ? `, ${user.institute_data.name}` : ''}! Here's what's happening in your institution.
          </p>
          {user && (
            <div className="mt-2 text-sm text-gray-500">
              <span className="font-medium">Logged in as:</span> {user.username} ({user.email}) | 
              <span className="ml-1">Role: {user.role}</span>
              {user.institute_data && (
                <>
                  <span className="ml-2">| Institute Code: {user.institute_data.code}</span>
                  <span className="ml-2">| State: {user.institute_data.state}</span>
                </>
              )}
            </div>
          )}
        </div>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-semibold text-gray-800 mb-2">{stat.value}</p>
                  <div className="flex items-center gap-1">
                    <span className={`text-sm ${stat.change.includes('%') ? 'text-green-600' : 'text-gray-600'}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={`p-3 bg-${stat.color}-50 rounded-xl`}>
                  <Icon size={24} className={`text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Enrollment Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="mb-6">
            <h3 className="text-gray-800 mb-1">Student Enrollment Trend</h3>
            <p className="text-sm text-gray-600">Monthly student growth over 6 months</p>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={enrollmentData}>
              <defs>
                <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Area type="monotone" dataKey="students" stroke="#3b82f6" strokeWidth={2} fill="url(#colorStudents)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Teacher Workload Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="mb-6">
            <h3 className="text-gray-800 mb-1">Teacher Workload by Department</h3>
            <p className="text-sm text-gray-600">Average teaching hours per week</p>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={workloadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#9ca3af" tick={{fontSize: 12}} angle={-15} textAnchor="end" height={70} />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Bar dataKey="hours" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Institution Ranking Trend Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="mb-6">
          <h3 className="text-gray-800 mb-1">NIRF Ranking Trend</h3>
          <p className="text-sm text-gray-600">Year-wise institution ranking improvement (Lower is better)</p>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={rankingData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="year" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" reversed domain={[30, 80]} />
            <Tooltip />
            <Line type="monotone" dataKey="ranking" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-gray-800 mb-4">Recent Activities</h3>
          <div className="space-y-4">
            {[
              { action: 'New student enrollment', name: 'John Doe', time: '2 hours ago', color: 'blue' },
              { action: 'Course updated', name: 'Machine Learning 101', time: '5 hours ago', color: 'green' },
              { action: 'Teacher assigned', name: 'Dr. Sarah Smith', time: '1 day ago', color: 'purple' },
              { action: 'Department meeting', name: 'Computer Science', time: '2 days ago', color: 'orange' },
            ].map((activity, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className={`w-2 h-2 mt-2 rounded-full bg-${activity.color}-500`}></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-gray-800 mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Average GPA</span>
              <span className="text-gray-800">3.6</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: '72%' }}></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Faculty Satisfaction</span>
              <span className="text-gray-800">88%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '88%' }}></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Course Completion Rate</span>
              <span className="text-gray-800">91%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-purple-500 h-2 rounded-full" style={{ width: '91%' }}></div>
            </div>

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-gray-600">Placement Success</span>
              <span className="text-gray-800">76%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className="bg-orange-500 h-2 rounded-full" style={{ width: '76%' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
