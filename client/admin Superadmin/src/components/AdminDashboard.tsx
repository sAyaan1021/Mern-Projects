import { useState } from 'react';
import { User } from '../App';
import { 
  LogOut, 
  Map, 
  BarChart3, 
  Upload,
  MessageSquare,
  Database,
  Shield,
  Building2,
  Bell
} from 'lucide-react';
import AnalyticsMap from './AnalyticsMap';
import BulkDataManager from './BulkDataManager';
import AIChatbot from './AIChatbot';
import DashboardOverview from './DashboardOverview';
import InstitutionManagement from './InstitutionManagement';
import AdminDashboardOverview from './AdminDashboardOverview';
import { AdminChat } from './AdminChat';
import { NotificationView } from './NotificationView';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

type TabType = 'overview' | 'analytics' | 'institutions' | 'bulk-data' | 'notifications' | 'chat';

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  const permissions = user.permissions || {
    canViewAnalytics: true,
    canExportData: true,
    canManageStates: false,
    canUploadData: true,
  };

  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: BarChart3, enabled: true },
    { id: 'analytics' as TabType, label: 'Analytics & Map', icon: Map, enabled: permissions.canViewAnalytics },
    { id: 'institutions' as TabType, label: 'Institutions', icon: Building2, enabled: true },
    { id: 'bulk-data' as TabType, label: 'Bulk Data', icon: Database, enabled: permissions.canUploadData },
    { id: 'notifications' as TabType, label: 'Notifications', icon: Bell, enabled: true },
    { id: 'chat' as TabType, label: 'Chat', icon: MessageSquare, enabled: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600">Unified Education Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsChatbotOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <MessageSquare className="w-5 h-5" />
                <span>AI Assistant</span>
              </button>
              <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-lg">
                <div className="text-right">
                  <p className="text-gray-900">{user.name}</p>
                  <p className="text-gray-600">{user.email}</p>
                  {user.stateName && (
                    <p className="text-gray-500 text-sm">{user.stateName} Admin</p>
                  )}
                  {!user.stateName && (
                    <p className="text-gray-500 text-sm">Administrator</p>
                  )}
                </div>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 -mb-px">
          <nav className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              if (!tab.enabled) return null;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600 bg-blue-50'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {activeTab === 'overview' && <AdminDashboardOverview user={user} permissions={permissions} />}
        {activeTab === 'analytics' && permissions.canViewAnalytics && (
          <AnalyticsMap canExport={permissions.canExportData} />
        )}
        {activeTab === 'institutions' && (
          <InstitutionManagement />
        )}
        {activeTab === 'bulk-data' && permissions.canUploadData && (
          <BulkDataManager canUpload={permissions.canUploadData} />
        )}
        {activeTab === 'notifications' && (
          <NotificationView />
        )}
        {activeTab === 'chat' && (
          <AdminChat />
        )}
      </main>

      {/* AI Chatbot */}
      {isChatbotOpen && (
        <AIChatbot onClose={() => setIsChatbotOpen(false)} userRole="admin" />
      )}
    </div>
  );
}