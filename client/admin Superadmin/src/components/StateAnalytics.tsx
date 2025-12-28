import { useState } from 'react';
import { StateData } from '../App';
import { ArrowLeft, Download, BookOpen, Trophy, Building, GraduationCap, ChevronDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface StateAnalyticsProps {
  state: StateData;
  onBack: () => void;
  canExport?: boolean;
}

export default function StateAnalytics({ state, onBack, canExport = true }: StateAnalyticsProps) {
  const [selectedReport, setSelectedReport] = useState<'subjects' | 'games' | 'infrastructure' | 'enrollment'>('subjects');

  const handleExport = () => {
    const data = {
      state: state.name,
      exportDate: new Date().toISOString(),
      analytics: state
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.name}-analytics-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const subjectData = Object.entries(state.subjects).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    score: value
  }));

  // District-wise ASER data with actual names
  const districtAserData = state.districts && state.districts.length > 0 
    ? state.districts.map(d => ({
        name: d.name,
        aser: d.aserScore
      }))
    : []; // If no districts, empty array

  const gamesData = Object.entries(state.games).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    participation: value
  }));

  const infrastructureData = Object.entries(state.infrastructure).map(([key, value]) => ({
    name: key.split(/(?=[A-Z])/).join(' ').charAt(0).toUpperCase() + key.split(/(?=[A-Z])/).join(' ').slice(1),
    count: value
  }));

  const enrollmentData = Object.entries(state.enrollment).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    students: value
  }));

  // Institution Types Pie Chart Data
  const totalInstitutions = state.totalSchools;
  const institutionTypeData = [
    { type: 'Government Schools', count: Math.round(totalInstitutions * 0.68), percentage: 68 },
    { type: 'Private Schools', count: Math.round(totalInstitutions * 0.22), percentage: 22 },
    { type: 'Government Colleges', count: Math.round(totalInstitutions * 0.06), percentage: 6 },
    { type: 'Private Colleges', count: Math.round(totalInstitutions * 0.04), percentage: 4 },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Simplified Header - Only Back Button and Title */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Map
          </button>
          <div>
            <h2 className="text-gray-900">{state.name} - Detailed Analytics</h2>
            <p className="text-gray-600">Comprehensive education data and insights</p>
          </div>
        </div>

        {/* Report Type Selector */}
        <div className="relative inline-block w-full md:w-auto">
          <select
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value as any)}
            className="appearance-none w-full px-6 py-3 pr-12 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="subjects">Subject-wise Performance Report</option>
            <option value="games">Game-wise Participation Report</option>
            <option value="infrastructure">Infrastructure Report</option>
            <option value="enrollment">Enrollment Report</option>
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white pointer-events-none" />
        </div>
      </div>

      {/* Charts based on selected report */}
      {selectedReport === 'subjects' && (
        <div className="space-y-6">
          {/* District-wise ASER Chart */}
          {districtAserData.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-gray-900 mb-4">District-wise ASER Scores</h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={districtAserData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="aser" fill="#10b981" name="ASER Score (%)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Subject-wise Performance Below */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-gray-900 mb-6">Subject-wise Performance Details</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <div>
                <h4 className="text-gray-800 mb-4">Performance by Subject</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={subjectData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="score" fill="#3b82f6" name="Score (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Institution Types Pie Chart - Replaces Radar */}
              <div>
                <h4 className="text-gray-800 mb-4">Institution Types Distribution</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={institutionTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, percentage }) => `${type.split(' ')[0]}: ${percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="percentage"
                    >
                      {institutionTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                {/* Legend for Institution Types */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {institutionTypeData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      ></div>
                      <span className="text-sm text-gray-700">{item.type}: {item.count.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Subject Details Table */}
            <div className="mt-6 overflow-x-auto">
              <h4 className="text-gray-800 mb-4">Detailed Subject Breakdown</h4>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-gray-700 border-b">Subject</th>
                    <th className="px-4 py-3 text-left text-gray-700 border-b">Score (%)</th>
                    <th className="px-4 py-3 text-left text-gray-700 border-b">Performance Level</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(state.subjects).map(([key, value]) => (
                    <tr key={key} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{key.charAt(0).toUpperCase() + key.slice(1)}</td>
                      <td className="px-4 py-3 text-gray-900">{value}%</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full ${
                          value >= 80 ? 'bg-green-100 text-green-700' :
                          value >= 70 ? 'bg-blue-100 text-blue-700' :
                          value >= 60 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {value >= 80 ? 'Excellent' : value >= 70 ? 'Good' : value >= 60 ? 'Average' : 'Needs Improvement'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedReport === 'games' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Game-wise Participation Report</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={gamesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="participation" fill="#10b981" name="Participation (%)" />
            </BarChart>
          </ResponsiveContainer>
          
          {/* Games Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Game</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Participation (%)</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(state.games).map(([key, value]) => (
                  <tr key={key} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{key.charAt(0).toUpperCase() + key.slice(1)}</td>
                    <td className="px-4 py-3 text-gray-900">{value}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedReport === 'infrastructure' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Infrastructure Report</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={infrastructureData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#f59e0b" name="Count" />
            </BarChart>
          </ResponsiveContainer>
          
          {/* Infrastructure Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Facility</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Count</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(state.infrastructure).map(([key, value]) => (
                  <tr key={key} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">
                      {key.split(/(?=[A-Z])/).join(' ').charAt(0).toUpperCase() + key.split(/(?=[A-Z])/).join(' ').slice(1)}
                    </td>
                    <td className="px-4 py-3 text-gray-900">{value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedReport === 'enrollment' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-gray-900 mb-4">Enrollment Report</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <div>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={enrollmentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="students" fill="#8b5cf6" name="Students" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            {/* Pie Chart */}
            <div>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={enrollmentData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, students }) => `${name}: ${students.toLocaleString()}`}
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
          
          {/* Enrollment Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Level</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Students</th>
                  <th className="px-4 py-3 text-left text-gray-700 border-b">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(state.enrollment).map(([key, value]) => {
                  const total = Object.values(state.enrollment).reduce((a, b) => a + b, 0);
                  const percentage = ((value / total) * 100).toFixed(1);
                  return (
                    <tr key={key} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{key.charAt(0).toUpperCase() + key.slice(1)}</td>
                      <td className="px-4 py-3 text-gray-900">{value.toLocaleString()}</td>
                      <td className="px-4 py-3 text-gray-900">{percentage}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}