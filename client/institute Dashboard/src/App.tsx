import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { SchoolApp } from './components/school/SchoolApp';
import { InstitutionApp } from './components/institution/InstitutionApp';

function AppContent() {
  const { isAuth, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  if (!isAuth) {
    return <Login />;
  }

  // Route to the appropriate dashboard based on user role
  // For now, defaulting to institution. Can be enhanced based on user.role
  const userRole = user?.role || 'institution';

  if (userRole === 'school') {
    return <SchoolApp onLogout={handleLogout} />;
  }

  return <InstitutionApp onLogout={handleLogout} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
