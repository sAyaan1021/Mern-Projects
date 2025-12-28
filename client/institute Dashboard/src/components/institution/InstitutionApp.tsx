import { useState } from 'react';
import { Layout } from '../shared/Layout';
import { InstitutionDashboard } from './InstitutionDashboard';
import { StudentManagement } from '../StudentManagement';
import { TeacherManagement } from '../TeacherManagement';
import { DepartmentManagement } from '../DepartmentManagement';
import { CourseManagement } from '../CourseManagement';
import { Attendance } from '../Attendance';
import { Reports } from '../Reports';
import { Settings } from '../Settings';
import { SchemesManagement } from './SchemesManagement';

interface InstitutionAppProps {
  onLogout: () => void;
}

export function InstitutionApp({ onLogout }: InstitutionAppProps) {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <InstitutionDashboard />;
      case 'students':
        return <StudentManagement role="institution" />;
      case 'teachers':
        return <TeacherManagement role="institution" />;
      case 'departments':
        return <DepartmentManagement role="institution" />;
      case 'courses':
        return <CourseManagement role="institution" />;
      case 'attendance':
        return <Attendance role="institution" />;
      case 'schemes':
        return <SchemesManagement />;
      case 'reports':
        return <Reports role="institution" />;
      case 'settings':
        return <Settings role="institution" />;
      default:
        return <InstitutionDashboard />;
    }
  };

  return (
    <Layout 
      currentPage={currentPage} 
      setCurrentPage={setCurrentPage}
      onLogout={onLogout}
      role="institution"
    >
      {renderPage()}
    </Layout>
  );
}
