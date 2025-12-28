import { Users, UserCheck, Building2, BookOpen, TrendingUp, Award } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

const statsCards = [
  { id: 1, title: 'Total Students', value: '2,847', icon: Users, color: 'blue', change: '+12%' },
  { id: 2, title: 'Total Teachers', value: '184', icon: UserCheck, color: 'green', change: '+5%' },
  { id: 3, title: 'Departments', value: '12', icon: Building2, color: 'purple', change: '0%' },
  { id: 4, title: 'Active Courses', value: '48', icon: BookOpen, color: 'orange', change: '+8%' },
  { id: 5, title: 'Placements', value: '1,245', icon: TrendingUp, color: 'pink', change: '+18%' },
  { id: 6, title: 'School Grade', value: 'A+', icon: Award, color: 'indigo', change: 'Excellent' },
];

const enrollmentData = [
  { month: 'Jan', students: 2400 },
  { month: 'Feb', students: 2520 },
  { month: 'Mar', students: 2600 },
  { month: 'Apr', students: 2680 },
  { month: 'May', students: 2750 },
  { month: 'Jun', students: 2847 },
];

const workloadData = [
  { name: 'Computer Science', hours: 42 },
  { name: 'Engineering', hours: 38 },
  { name: 'Business', hours: 35 },
  { name: 'Arts', hours: 30 },
  { name: 'Science', hours: 40 },
  { name: 'Mathematics', hours: 36 },
];

const attendanceData = [
  { month: 'Jan', attendance: 92 },
  { month: 'Feb', attendance: 89 },
  { month: 'Mar', attendance: 94 },
  { month: 'Apr', attendance: 91 },
  { month: 'May', attendance: 93 },
  { month: 'Jun', attendance: 95 },
];

export function SchoolDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-800 mb-2">Dashboard Overview</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening in your school.</p>
        </div>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
                  <p className="text-gray-800 mb-2">{stat.value}</p>
                  <div className="flex items-center gap-1">
                    <span className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600' : 'text-gray-600'}`}>
                      {stat.change}
                    </span>
                    <span className="text-xs text-gray-500">vs last month</span>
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

      {/* Attendance Trend Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="mb-6">
          <h3 className="text-gray-800 mb-1">Attendance Trend</h3>
          <p className="text-sm text-gray-600">Overall attendance percentage over 6 months</p>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={attendanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" domain={[80, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="attendance" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', r: 4 }} />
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
