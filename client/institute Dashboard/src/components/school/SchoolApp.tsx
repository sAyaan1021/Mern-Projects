import { useState } from 'react';
import { Layout } from '../shared/Layout';
import { SchoolDashboard } from './SchoolDashboard';
import { StudentManagement } from '../StudentManagement';
import { TeacherManagement } from '../TeacherManagement';
import { DepartmentManagement } from '../DepartmentManagement';
import { CourseManagement } from '../CourseManagement';
import { Attendance } from '../Attendance';
import { Reports } from '../Reports';
import { Settings } from '../Settings';

interface SchoolAppProps {
  onLogout: () => void;
}

export function SchoolApp({ onLogout }: SchoolAppProps) {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <SchoolDashboard />;
      case 'students':
        return <StudentManagement role="school" />;
      case 'teachers':
        return <TeacherManagement role="school" />;
      case 'departments':
        return <DepartmentManagement role="school" />;
      case 'courses':
        return <CourseManagement role="school" />;
      case 'attendance':
        return <Attendance role="school" />;
      case 'reports':
        return <Reports role="school" />;
      case 'settings':
        return <Settings role="school" />;
      default:
        return <SchoolDashboard />;
    }
  };

  return (
    <Layout 
      currentPage={currentPage} 
      setCurrentPage={setCurrentPage}
      onLogout={onLogout}
      role="school"
    >
      {renderPage()}
    </Layout>
  );
}
