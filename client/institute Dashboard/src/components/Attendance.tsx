import { useState, useEffect } from 'react';
import { Calendar, Download, ChevronLeft, ChevronRight, Users, Loader2, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getClassAttendance, getAttendanceByDate, getTeacherAttendanceAnalytics } from '../services/attendanceService';
import { getStudents } from '../services/studentService';
import { useAuth } from '../contexts/AuthContext';

interface AttendanceProps {
  role: 'school' | 'institution';
}

export function Attendance({ role }: AttendanceProps) {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date()); // Default to today
  const [selectedClass, setSelectedClass] = useState('All Classes');
  const [loading, setLoading] = useState(true);
  const [loadingDateAttendance, setLoadingDateAttendance] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [classAttendanceData, setClassAttendanceData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState([
    { name: 'Present', value: 0, color: '#10b981' },
    { name: 'Absent', value: 0, color: '#ef4444' },
  ]);
  const [stats, setStats] = useState({
    overallAttendance: 0,
    presentToday: 0,
    absentToday: 0,
    onLeave: 0,
    totalStudents: 0,
  });
  const [attendanceByDate, setAttendanceByDate] = useState<{ [key: string]: number }>({});
  const [uniqueClasses, setUniqueClasses] = useState<string[]>([]);
  const [selectedDateAttendance, setSelectedDateAttendance] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => {
    fetchStudentsForClasses();
    fetchMonthlyAttendanceData();
  }, [currentDate, selectedClass]);

  useEffect(() => {
    fetchSelectedDateAttendance();
  }, [selectedDate, selectedClass]);

  const fetchStudentsForClasses = async () => {
    try {
      const studentsData = await getStudents({ limit: 1000 });
      const studentsArray = Array.isArray(studentsData) ? studentsData : [];
      setStudents(studentsArray);
      const classes = Array.from(new Set(
        studentsArray
          .map((s: any) => s.current_class)
          .filter(Boolean)
      ));
      setUniqueClasses(classes);
    } catch (err) {
      console.error('Error fetching classes:', err);
    }
  };

  const fetchSelectedDateAttendance = async () => {
    try {
      setLoadingDateAttendance(true);
      setError(null);

      const dateStr = selectedDate.toISOString().split('T')[0];
      
      let attendanceRecords: any[] = [];
      
      if (selectedClass !== 'All Classes') {
        // Fetch for specific class
        const classAttendance = await getClassAttendance(selectedClass, {
          attendance_date: dateStr,
        });
        attendanceRecords = Array.isArray(classAttendance) ? classAttendance : [];
      } else {
        // Fetch for all classes
        const dateAttendance = await getAttendanceByDate(dateStr);
        attendanceRecords = Array.isArray(dateAttendance) ? dateAttendance : [];
      }

      // Fetch all students to map student_id to student data
      const allStudents = await getStudents({ limit: 1000 });
      const studentsArray = Array.isArray(allStudents) ? allStudents : [];
      const studentMap = new Map(studentsArray.map((s: any) => [s.id, s]));

      // Enrich attendance records with student data
      const enrichedRecords = attendanceRecords.map((record: any) => {
        const student = studentMap.get(record.student_id) || null;
        return {
          ...record,
          student,
        };
      });

      // Filter by selected class if needed
      let filteredRecords = enrichedRecords;
      if (selectedClass !== 'All Classes') {
        filteredRecords = enrichedRecords.filter((record: any) => 
          record.academic_year?.class_name === selectedClass
        );
      }

      setSelectedDateAttendance(filteredRecords);

      // Update stats for selected date (status is capitalized: "Present", "Absent", "Late")
      const present = filteredRecords.filter((r: any) => 
        r.status?.toLowerCase() === 'present' || r.is_present === true
      ).length;
      const absent = filteredRecords.filter((r: any) => 
        r.status?.toLowerCase() === 'absent' || r.is_present === false
      ).length;
      const late = filteredRecords.filter((r: any) => 
        r.status?.toLowerCase() === 'late'
      ).length;
      const onLeave = filteredRecords.filter((r: any) => 
        r.status?.toLowerCase() === 'leave'
      ).length;
      const total = filteredRecords.length;

      const overallAttendance = total > 0 
        ? ((present / total) * 100).toFixed(1) 
        : 0;

      setStats({
        overallAttendance: parseFloat(overallAttendance),
        presentToday: present,
        absentToday: absent,
        onLeave: onLeave + late, // Include late in onLeave for now
        totalStudents: students.length || total,
      });

      // Update monthly data
      setMonthlyData([
        { name: 'Present', value: present, color: '#10b981' },
        { name: 'Absent', value: absent, color: '#ef4444' },
      ]);

      // Update class-wise data
      if (selectedClass !== 'All Classes') {
        setClassAttendanceData([{
          class: selectedClass,
          present,
          absent,
        }]);
      } else {
        // Group by class from academic_year
        const classMap: { [key: string]: { present: number; absent: number } } = {};
        filteredRecords.forEach((record: any) => {
          const className = record.academic_year?.class_name || 'Unknown';
          if (!classMap[className]) {
            classMap[className] = { present: 0, absent: 0 };
          }
          const status = record.status?.toLowerCase() || '';
          if (status === 'present' || record.is_present === true) {
            classMap[className].present++;
          } else if (status === 'absent' || record.is_present === false) {
            classMap[className].absent++;
          }
        });
        
        const classData = Object.entries(classMap).map(([className, data]) => ({
          class: className,
          present: data.present,
          absent: data.absent,
        }));
        setClassAttendanceData(classData);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to fetch attendance data');
      console.error('Error fetching selected date attendance:', err);
    } finally {
      setLoadingDateAttendance(false);
    }
  };

  const fetchMonthlyAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;

      // Fetch attendance for each day in the month (for calendar visualization)
      const dateAttendance: { [key: string]: number } = {};
      for (let day = 1; day <= new Date(year, month, 0).getDate(); day++) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        try {
          const dayAttendance = await getAttendanceByDate(dateStr);
          const dayRecords = Array.isArray(dayAttendance) ? dayAttendance : [];
          const dayPresent = dayRecords.filter((r: any) => 
            r.status?.toLowerCase() === 'present' || r.is_present === true
          ).length;
          const dayTotal = dayRecords.length;
          dateAttendance[dateStr] = dayTotal > 0 ? (dayPresent / dayTotal) * 100 : 0;
        } catch (err) {
          // Skip errors for individual days
        }
      }
      setAttendanceByDate(dateAttendance);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Failed to fetch monthly attendance data');
      console.error('Error fetching monthly attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const getAttendanceColor = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const attendance = attendanceByDate[dateStr] || 0;
    
    if (attendance > 90) return 'bg-green-500';
    if (attendance > 75) return 'bg-yellow-500';
    if (attendance > 60) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const handleDateClick = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const clickedDate = new Date(year, month, day);
    setSelectedDate(clickedDate);
  };

  const isDateSelected = (day: number) => {
    return (
      day === selectedDate.getDate() &&
      currentDate.getMonth() === selectedDate.getMonth() &&
      currentDate.getFullYear() === selectedDate.getFullYear()
    );
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-gray-800 mb-2">Attendance Management</h1>
          <p className="text-gray-600">Track and monitor student attendance</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition shadow-lg hover:shadow-xl">
          <Download size={20} />
          Export Report
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Overall Attendance</p>
              <div className="p-2 bg-green-50 rounded-lg">
                <Users size={20} className="text-green-600" />
              </div>
            </div>
            <p className="text-gray-800 mb-1">{stats.overallAttendance.toFixed(1)}%</p>
            <p className="text-xs text-gray-500">Attendance rate for selected date</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Present Today</p>
              <div className="p-2 bg-blue-50 rounded-lg">
                <Users size={20} className="text-blue-600" />
              </div>
            </div>
            <p className="text-gray-800 mb-1">{stats.presentToday.toLocaleString()}</p>
            <p className="text-xs text-gray-500">Present on selected date</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Absent Today</p>
              <div className="p-2 bg-red-50 rounded-lg">
                <Users size={20} className="text-red-600" />
              </div>
            </div>
            <p className="text-gray-800 mb-1">{stats.absentToday.toLocaleString()}</p>
            <p className="text-xs text-red-600">
              {stats.totalStudents > 0 
                ? ((stats.absentToday / stats.totalStudents) * 100).toFixed(1) 
                : 0}% of total
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">On Leave</p>
              <div className="p-2 bg-orange-50 rounded-lg">
                <Users size={20} className="text-orange-600" />
              </div>
            </div>
            <p className="text-gray-800 mb-1">{stats.onLeave.toLocaleString()}</p>
            <p className="text-xs text-gray-500">Approved leaves</p>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class-wise Attendance */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="mb-6">
            <h3 className="text-gray-800 mb-1">Class-wise Attendance</h3>
            <p className="text-sm text-gray-600">Attendance by class for {formatDate(selectedDate)}</p>
          </div>
          {classAttendanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={classAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="class" stroke="#9ca3af" tick={{fontSize: 12}} />
                <YAxis stroke="#9ca3af" />
                <Tooltip />
                <Bar dataKey="present" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No attendance data available
            </div>
          )}
        </div>

        {/* Monthly Overview */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="mb-6">
            <h3 className="text-gray-800 mb-1">Monthly Overview</h3>
            <p className="text-sm text-gray-600">Total attendance this month</p>
          </div>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={monthlyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {monthlyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {monthlyData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-sm text-gray-600">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Attendance Calendar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-gray-800 mb-1">Monthly Attendance Calendar</h3>
            <p className="text-sm text-gray-600">Visual representation of daily attendance</p>
          </div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>All Classes</option>
            {uniqueClasses.map(cls => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>

        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex items-center gap-2">
            <Calendar size={20} className="text-blue-600" />
            <span className="text-gray-800">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
          </div>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <ChevronRight size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-sm text-gray-600 py-2">
              {day}
            </div>
          ))}
          
          {/* Empty cells for days before month starts */}
          {Array.from({ length: firstDayOfMonth }).map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square"></div>
          ))}
          
          {/* Days of the month */}
          {Array.from({ length: daysInMonth }).map((_, index) => {
            const day = index + 1;
            const isToday = 
              day === new Date().getDate() &&
              currentDate.getMonth() === new Date().getMonth() &&
              currentDate.getFullYear() === new Date().getFullYear();
            const isSelected = isDateSelected(day);
            
            return (
              <div
                key={day}
                onClick={() => handleDateClick(day)}
                className={`relative aspect-square flex flex-col items-center justify-center rounded-xl border-2 cursor-pointer transition hover:shadow-md ${
                  isSelected
                    ? 'border-blue-600 bg-blue-100 shadow-md ring-2 ring-blue-300'
                    : isToday 
                    ? 'border-blue-400 bg-blue-50' 
                    : 'border-gray-100 bg-gray-50 hover:bg-gray-100'
                }`}
                title={`Click to view attendance for ${day}/${currentDate.getMonth() + 1}/${currentDate.getFullYear()}`}
              >
                <span className={`text-sm mb-1 ${isSelected ? 'font-semibold text-blue-900' : isToday ? 'font-medium text-blue-700' : 'text-gray-800'}`}>
                  {day}
                </span>
                <div className={`w-2 h-2 rounded-full ${getAttendanceColor(day)}`}></div>
                {isSelected && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-sm text-gray-600">90-100%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-sm text-gray-600">75-89%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span className="text-sm text-gray-600">60-74%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-sm text-gray-600">Below 60%</span>
          </div>
        </div>
      </div>

      {/* Selected Date Attendance Details */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className="text-gray-800 mb-1">Attendance Details</h3>
            <p className="text-sm text-gray-600">
              {formatDate(selectedDate)}
              {selectedClass !== 'All Classes' && ` - ${selectedClass}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Total Records:</span>
            <span className="text-sm font-semibold text-gray-800">{selectedDateAttendance.length}</span>
          </div>
        </div>

        {loadingDateAttendance ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-blue-500" size={32} />
          </div>
        ) : selectedDateAttendance.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No attendance records found for this date
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Enrollment No.</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Class</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {selectedDateAttendance.map((record: any, index: number) => {
                  const student = record.student || {};
                  const subject = record.subject || {};
                  const academicYear = record.academic_year || {};
                  const status = record.status || '';
                  const statusLower = status.toLowerCase();
                  
                  return (
                    <tr key={record.id || index} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {student 
                          ? `${student.first_name || ''} ${student.last_name || ''}`.trim() || `Student ID: ${record.student_id}`
                          : `Student ID: ${record.student_id}`}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {student?.enrollment_number || record.student_id || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {academicYear?.class_name || student?.current_class || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {subject?.name || 'Class-level'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                          statusLower === 'present' || record.is_present === true
                            ? 'bg-green-100 text-green-800'
                            : statusLower === 'absent' || record.is_present === false
                            ? 'bg-red-100 text-red-800'
                            : statusLower === 'late'
                            ? 'bg-yellow-100 text-yellow-800'
                            : statusLower === 'leave'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {status || (record.is_present ? 'Present' : 'Absent')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {record.created_at 
                          ? new Date(record.created_at).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })
                          : record.attendance_date
                          ? new Date(record.attendance_date + 'T00:00:00').toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })
                          : 'N/A'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
