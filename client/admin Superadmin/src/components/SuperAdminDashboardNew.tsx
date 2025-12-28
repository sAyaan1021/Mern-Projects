import { useState } from 'react';
import { SuperAdminDashboardLayout } from './SuperAdminDashboardLayout';
import { SuperAdminDashboardHome } from './SuperAdminDashboardHome';
import { NotificationManagement } from './NotificationManagement';
import { ChatModule } from './ChatModule';
import { UsersManagement } from './UsersManagement';
import { ProfileScreen } from './ProfileScreen';
import { ChangePasswordScreen } from './ChangePasswordScreen';

interface SuperAdminDashboardNewProps {
  onLogout: () => void;
}

export function SuperAdminDashboardNew({ onLogout }: SuperAdminDashboardNewProps) {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <SuperAdminDashboardHome />;
      case 'notifications':
        return <NotificationManagement />;
      case 'chat':
        return <ChatModule />;
      case 'users':
        return <UsersManagement />;
      case 'profile':
        return <ProfileScreen />;
      case 'change-password':
        return <ChangePasswordScreen />;
      case 'settings':
        return <ProfileScreen />;
      default:
        return <SuperAdminDashboardHome />;
    }
  };

  return (
    <SuperAdminDashboardLayout
      currentView={currentView}
      onViewChange={setCurrentView}
      onLogout={onLogout}
    >
      {renderView()}
    </SuperAdminDashboardLayout>
  );
}
