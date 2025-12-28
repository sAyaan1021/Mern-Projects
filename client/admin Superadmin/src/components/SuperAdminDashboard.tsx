import { useState } from 'react';
import { User } from '../App';
import { 
  LogOut, 
  Users, 
  Map, 
  BarChart3, 
  Upload, 
  UserPlus,
  Settings,
  MessageSquare,
  Database
} from 'lucide-react';
import CreateAdmin from './CreateAdmin';
import AnalyticsMap from './AnalyticsMap';
import AdminManagement from './AdminManagement';
import BulkDataManager from './BulkDataManager';
import AIChatbot from './AIChatbot';
import DashboardOverview from './DashboardOverview';
import SuperAdminDashboardOverview from './SuperAdminDashboardOverview';

interface SuperAdminDashboardProps {
  user: User;
  onLogout: () => void;
}

type TabType = 'overview' | 'create-admin' | 'manage-admins' | 'analytics' | 'bulk-data' | 'settings';

export default function SuperAdminDashboard({ user, onLogout }: SuperAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  const tabs = [
    { id: 'overview' as TabType, label: 'Overview', icon: BarChart3 },
    { id: 'analytics' as TabType, label: 'Analytics & Map', icon: Map },
    { id: 'create-admin' as TabType, label: 'Create Admin', icon: UserPlus },
    { id: 'manage-admins' as TabType, label: 'Manage Admins', icon: Users },
    { id: 'bulk-data' as TabType, label: 'Bulk Data', icon: Database },
    { id: 'settings' as TabType, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">Super Admin Dashboard</h1>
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
                  <p className="text-gray-500 text-sm">Super Administrator</p>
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
        {activeTab === 'overview' && <SuperAdminDashboardOverview />}
        {activeTab === 'create-admin' && <CreateAdmin />}
        {activeTab === 'manage-admins' && <AdminManagement />}
        {activeTab === 'analytics' && <AnalyticsMap />}
        {activeTab === 'bulk-data' && <BulkDataManager />}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-gray-900 mb-4">Settings</h2>
            <p className="text-gray-600">System settings and configuration options will be available here.</p>
          </div>
        )}
      </main>

      {/* AI Chatbot */}
      {isChatbotOpen && (
        <AIChatbot onClose={() => setIsChatbotOpen(false)} userRole="superadmin" />
      )}
    </div>
  );
}