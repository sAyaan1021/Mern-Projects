import { Users, Building2, School, GraduationCap, BookOpen, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const statsData = [
  {
    title: 'Total Admins',
    value: '142',
    change: '+12%',
    icon: Users,
    color: 'bg-blue-500',
  },
  {
    title: 'Total Institutions',
    value: '2,847',
    change: '+8%',
    icon: Building2,
    color: 'bg-blue-600',
  },
  {
    title: 'Total Schools',
    value: '15,234',
    change: '+15%',
    icon: School,
    color: 'bg-blue-700',
  },
  {
    title: 'Total Teachers',
    value: '89,456',
    change: '+5%',
    icon: GraduationCap,
    color: 'bg-blue-800',
  },
  {
    title: 'Total Students',
    value: '1,234,567',
    change: '+18%',
    icon: BookOpen,
    color: 'bg-blue-900',
  },
];

const monthlyData = [
  { month: 'Jan', students: 1150000, teachers: 85000 },
  { month: 'Feb', students: 1165000, teachers: 86000 },
  { month: 'Mar', students: 1180000, teachers: 87000 },
  { month: 'Apr', students: 1195000, teachers: 87500 },
  { month: 'May', students: 1210000, teachers: 88500 },
  { month: 'Jun', students: 1234567, teachers: 89456 },
];

const stateDistribution = [
  { state: 'Maharashtra', count: 185234 },
  { state: 'Uttar Pradesh', count: 167890 },
  { state: 'Karnataka', count: 145678 },
  { state: 'Tamil Nadu', count: 134567 },
  { state: 'Gujarat', count: 123456 },
  { state: 'Others', count: 477742 },
];

export function SuperAdminDashboardHome() {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statsData.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border-l-4 border-l-blue-600">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-600 mb-1">{stat.title}</p>
                    <h3 className="text-gray-900 mb-1">{stat.value}</h3>
                    <div className="flex items-center gap-1 text-green-600">
                      <TrendingUp className="w-3 h-3" />
                      <span className="text-green-600">{stat.change}</span>
                    </div>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Growth Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="students" stroke="#2563eb" strokeWidth={2} name="Students" />
                <Line type="monotone" dataKey="teachers" stroke="#60a5fa" strokeWidth={2} name="Teachers" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* State Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Student Distribution by State</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stateDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="state" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { action: 'New admin created', details: 'Maharashtra State Admin', time: '2 hours ago' },
              { action: 'Institution registered', details: 'ABC International School, Mumbai', time: '5 hours ago' },
              { action: 'Bulk data uploaded', details: '1,234 student records', time: '1 day ago' },
              { action: 'Report generated', details: 'Q2 Analytics Report', time: '2 days ago' },
              { action: 'Permission updated', details: 'Tamil Nadu Admin - Export access granted', time: '3 days ago' },
            ].map((activity, index) => (
              <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
                <div className="flex-1">
                  <p className="text-gray-900">{activity.action}</p>
                  <p className="text-gray-600">{activity.details}</p>
                </div>
                <p className="text-gray-500">{activity.time}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
