import { useState, useEffect } from 'react';
import { StateData, User } from '../App';
import { TrendingUp, Users, School, BookOpen, Award, Calendar } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardOverviewProps {
  isAdmin?: boolean;
  permissions?: User['permissions'];
}

export default function DashboardOverview({ isAdmin = false, permissions }: DashboardOverviewProps) {
  const [states, setStates] = useState<StateData[]>([]);
  const [admins, setAdmins] = useState<User[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const statesData = localStorage.getItem('statesData');
    if (statesData) {
      setStates(JSON.parse(statesData));
    }

    if (!isAdmin) {
      const usersData = localStorage.getItem('users');
      if (usersData) {
        const users: User[] = JSON.parse(usersData);
        setAdmins(users.filter(u => u.role === 'admin'));
      }
    }
  };

  const totalSchools = states.reduce((sum, s) => sum + s.totalSchools, 0);
  const totalStudents = states.reduce((sum, s) => sum + s.totalStudents, 0);
  const avgLiteracy = states.length > 0 ? (states.reduce((sum, s) => sum + s.literacyRate, 0) / states.length).toFixed(2) : '0';
  const avgScore = states.length > 0
    ? (states.reduce((sum, s) => {
        const scores = Object.values(s.subjects);
        return sum + scores.reduce((a, b) => a + b, 0) / scores.length;
      }, 0) / states.length).toFixed(1)
    : '0';

  // Top performing states
  const topStates = [...states]
    .sort((a, b) => b.literacyRate - a.literacyRate)
    .slice(0, 5);

  // Literacy trend data (mock trend)
  const trendData = states.map(state => ({
    name: state.code,
    literacy: state.literacyRate,
    avgScore: (Object.values(state.subjects).reduce((a, b) => a + b, 0) / Object.values(state.subjects).length).toFixed(1)
  }));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-white mb-2">Welcome to the Dashboard</h2>
            <p className="text-blue-100">
              Here's an overview of the education statistics across India
            </p>
            <div className="flex items-center gap-2 mt-4 text-blue-100">
              <Calendar className="w-4 h-4" />
              <span>Last updated: {new Date().toLocaleDateString()}</span>
            </div>
          </div>
          <Award className="w-24 h-24 text-white opacity-20" />
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <School className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-gray-600 mb-1">Total Schools</p>
          <p className="text-gray-900">{totalSchools.toLocaleString()}</p>
          <p className="text-green-600 text-sm mt-2">Across {states.length} states</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-gray-600 mb-1">Total Students</p>
          <p className="text-gray-900">{totalStudents.toLocaleString()}</p>
          <p className="text-blue-600 text-sm mt-2">+5.2% from last year</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-gray-600 mb-1">Avg Literacy Rate</p>
          <p className="text-gray-900">{avgLiteracy}%</p>
          <p className="text-blue-600 text-sm mt-2">+2.1% improvement</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-gray-600 mb-1">Avg Performance</p>
          <p className="text-gray-900">{avgScore}%</p>
          <p className="text-blue-600 text-sm mt-2">Across all subjects</p>
        </div>
      </div>

      {/* Admin Count (Super Admin only) */}
      {!isAdmin && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-6 h-6 text-blue-600" />
            <h3 className="text-gray-900">Admin Accounts</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-gray-900">{admins.length}</p>
              <p className="text-gray-600">Total Admins</p>
            </div>
            <div className="h-12 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-gray-900">
                {admins.filter(a => a.permissions?.canViewAnalytics).length}
              </p>
              <p className="text-gray-600">Can View Analytics</p>
            </div>
            <div className="h-12 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-gray-900">
                {admins.filter(a => a.permissions?.canUploadData).length}
              </p>
              <p className="text-gray-600">Can Upload Data</p>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Literacy Rate Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Literacy Rates by State</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="literacy" fill="#3b82f6" name="Literacy Rate (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Trend */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Average Performance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="avgScore" stroke="#3b82f6" strokeWidth={2} name="Avg Score (%)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Performing States */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Top Performing States (by Literacy Rate)</h3>
        <div className="space-y-3">
          {topStates.map((state, index) => (
            <div key={state.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="text-gray-900">{state.name}</p>
                <p className="text-gray-600">
                  {state.totalStudents.toLocaleString()} students • {state.totalSchools.toLocaleString()} schools
                </p>
              </div>
              <div className="text-right">
                <p className="text-gray-900">{state.literacyRate}%</p>
                <p className="text-gray-600">Literacy Rate</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}