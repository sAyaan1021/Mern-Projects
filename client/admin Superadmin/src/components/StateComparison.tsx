import { StateData } from '../App';
import { ArrowLeft, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface StateComparisonProps {
  states: StateData[];
  onBack: () => void;
  canExport?: boolean;
}

export default function StateComparison({ states, onBack, canExport = true }: StateComparisonProps) {
  const handleExport = () => {
    const data = {
      comparedStates: states.map(s => s.name),
      exportDate: new Date().toISOString(),
      comparison: states
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `state-comparison-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Prepare comparison data
  const literacyData = states.map(state => ({
    name: state.name,
    literacy: state.literacyRate
  }));

  const subjectsComparison = [
    {
      subject: 'Mathematics',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.subjects.mathematics }), {})
    },
    {
      subject: 'Science',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.subjects.science }), {})
    },
    {
      subject: 'English',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.subjects.english }), {})
    },
    {
      subject: 'Social Science',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.subjects.socialScience }), {})
    },
    {
      subject: 'Hindi',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.subjects.hindi }), {})
    }
  ];

  const enrollmentComparison = [
    {
      level: 'Primary',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.enrollment.primary }), {})
    },
    {
      level: 'Secondary',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.enrollment.secondary }), {})
    },
    {
      level: 'Higher Secondary',
      ...states.reduce((acc, state) => ({ ...acc, [state.name]: state.enrollment.higherSecondary }), {})
    }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <div>
              <h2 className="text-gray-900">State Comparison</h2>
              <p className="text-gray-600">Comparing {states.map(s => s.name).join(', ')}</p>
            </div>
          </div>
          {canExport && (
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-5 h-5" />
              Export Comparison
            </button>
          )}
        </div>
      </div>

      {/* Quick Stats Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {states.map((state, index) => (
          <div key={state.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: COLORS[index] }}
              />
              <h3 className="text-gray-900">{state.name}</h3>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-gray-600">Total Schools</p>
                <p className="text-gray-900">{state.totalSchools.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-600">Total Students</p>
                <p className="text-gray-900">{state.totalStudents.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-600">Literacy Rate</p>
                <p className="text-gray-900">{state.literacyRate}%</p>
              </div>
              <div>
                <p className="text-gray-600">Avg. Subject Score</p>
                <p className="text-gray-900">
                  {(Object.values(state.subjects).reduce((a, b) => a + b, 0) / Object.values(state.subjects).length).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Literacy Rate Comparison */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Literacy Rate Comparison</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={literacyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="literacy" fill="#3b82f6" name="Literacy Rate (%)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Subject Performance Comparison */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Subject Performance Comparison</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={subjectsComparison}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="subject" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            {states.map((state, index) => (
              <Bar
                key={state.id}
                dataKey={state.name}
                fill={COLORS[index]}
                name={state.name}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Enrollment Comparison */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Enrollment Comparison by Level</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={enrollmentComparison}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="level" />
            <YAxis />
            <Tooltip />
            <Legend />
            {states.map((state, index) => (
              <Bar
                key={state.id}
                dataKey={state.name}
                fill={COLORS[index]}
                name={state.name}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Comparison Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Detailed Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-gray-700 border-b">Metric</th>
                {states.map(state => (
                  <th key={state.id} className="px-4 py-3 text-left text-gray-700 border-b">
                    {state.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-4 py-3 text-gray-900">Total Schools</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.totalSchools.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="px-4 py-3 text-gray-900">Total Students</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.totalStudents.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="px-4 py-3 text-gray-900">Literacy Rate</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.literacyRate}%
                  </td>
                ))}
              </tr>
              <tr className="border-b bg-gray-50">
                <td className="px-4 py-3 text-gray-900">Mathematics</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.subjects.mathematics}%
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="px-4 py-3 text-gray-900">Science</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.subjects.science}%
                  </td>
                ))}
              </tr>
              <tr className="border-b bg-gray-50">
                <td className="px-4 py-3 text-gray-900">English</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.subjects.english}%
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="px-4 py-3 text-gray-900">Social Science</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.subjects.socialScience}%
                  </td>
                ))}
              </tr>
              <tr className="border-b bg-gray-50">
                <td className="px-4 py-3 text-gray-900">Hindi</td>
                {states.map(state => (
                  <td key={state.id} className="px-4 py-3 text-gray-700">
                    {state.subjects.hindi}%
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}