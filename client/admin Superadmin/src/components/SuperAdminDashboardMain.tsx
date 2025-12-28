import { useState, useEffect } from 'react';
import { User } from '../App';
import { 
  LogOut, 
  Users, 
  Map, 
  BarChart3, 
  Upload, 
  Bell,
  MessageSquare,
  UserCircle,
  Bot,
  School
} from 'lucide-react';
import AnalyticsMap from './AnalyticsMap';
import AdminManagement from './AdminManagement';
import BulkDataManager from './BulkDataManager';
import SuperAdminDashboardOverview from './SuperAdminDashboardOverview';
import { NotificationManagement } from './NotificationManagement';
import { ChatModule } from './ChatModule';
import { ProfileScreen } from './ProfileScreen';
import { ChangePasswordScreen } from './ChangePasswordScreen';
import InstitutionDataView from './InstitutionDataView';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import AIChatbot from './AIChatbot';
import { apiService } from '../services/api';

interface SuperAdminDashboardMainProps {
  user: User;
  onLogout: () => void;
}

type TabType = 'overview' | 'manage-admins' | 'analytics' | 'bulk-data' | 'institutions' | 'notifications' | 'chat' | 'profile';

export default function SuperAdminDashboardMain({ user, onLogout }: SuperAdminDashboardMainProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [isAIChatbotOpen, setIsAIChatbotOpen] = useState(false);

  // Fetch unread counts
  useEffect(() => {
    fetchUnreadCounts();
    // Refresh counts every 30 seconds
    const interval = setInterval(fetchUnreadCounts, 30000);
    return () => clearInterval(interval);
  }, []);

  // Refresh counts when notifications or chat tab is opened
  useEffect(() => {
    if (activeTab === 'notifications' || activeTab === 'chat') {
      fetchUnreadCounts();
    }
  }, [activeTab]);

  const fetchUnreadCounts = async () => {
    try {
      // Fetch notifications for super_admin role
      // The API returns notifications where super_admin is in target_roles
      const notifications = await apiService.getNotifications({ skip: 0, limit: 100 });
      // All notifications returned are relevant to super_admin (API filters by role)
      const unreadNotifs = Array.isArray(notifications) ? notifications.length : 0;
      setUnreadNotifications(unreadNotifs);

      // Fetch admins using super admin endpoint (returns array directly)
      const adminsData = await apiService.getAllAdmins({ skip: 0, limit: 1000 });
      const admins = Array.isArray(adminsData) ? adminsData : (adminsData?.admins || []);
      let totalUnread = 0;
      
      for (const admin of admins) {
        // If last message exists, is from the admin (not super admin), and is unread
        if (admin.last_message && 
            admin.last_message.sender_admin_id === admin.id && 
            !admin.last_message.is_read) {
          totalUnread++;
        }
      }
      setUnreadMessages(totalUnread);
    } catch (err) {
      console.error('Failed to fetch unread counts:', err);
      // Don't show error to user, just log it
    }
  };

  const tabs = [
    { id: 'overview' as TabType, label: 'Dashboard', icon: BarChart3 },
    { id: 'analytics' as TabType, label: 'Analytics & Map', icon: Map },
    { id: 'manage-admins' as TabType, label: 'Manage Admins', icon: Users },
    { id: 'institutions' as TabType, label: 'Institutions', icon: School },
    { id: 'bulk-data' as TabType, label: 'Upload Data', icon: Upload },
    { id: 'notifications' as TabType, label: 'Notifications', icon: Bell },
    { id: 'chat' as TabType, label: 'Chat', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-indigo-50/20">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-40 shadow-md">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left: Logo & Title */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">Super Admin Dashboard</h1>
                <p className="text-gray-600">Unified Education Platform</p>
              </div>
            </div>

            {/* Right: Actions & Profile */}
            <div className="flex items-center gap-3">
              {/* AI Assistant Button */}
              <button
                onClick={() => setIsAIChatbotOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-md"
              >
                <Bot className="w-5 h-5" />
                <span>AI Assistant</span>
              </button>

              {/* Notifications */}
              <button
                onClick={() => setActiveTab('notifications')}
                className={`relative p-2 rounded-lg transition-colors ${
                  activeTab === 'notifications'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-600 hover:bg-red-600 text-white text-xs">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </Badge>
                )}
              </button>

              {/* Chat */}
              <button
                onClick={() => setActiveTab('chat')}
                className={`relative p-2 rounded-lg transition-colors ${
                  activeTab === 'chat'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                title="Chat with Admins"
              >
                <MessageSquare className="w-5 h-5" />
                {unreadMessages > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-600 hover:bg-red-600 text-white text-xs">
                    {unreadMessages > 9 ? '9+' : unreadMessages}
                  </Badge>
                )}
              </button>

              {/* Profile */}
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                <UserCircle className="w-5 h-5" />
                <div className="text-left">
                  <p className={activeTab === 'profile' ? 'text-white' : 'text-gray-900'}>
                    {user.name}
                  </p>
                  <p className={`text-sm ${activeTab === 'profile' ? 'text-blue-100' : 'text-gray-600'}`}>
                    Super Admin
                  </p>
                </div>
              </button>

              {/* Logout */}
              <button
                onClick={onLogout}
                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 -mb-px">
          <nav className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const unreadCount = tab.id === 'notifications' ? unreadNotifications : 
                                 tab.id === 'chat' ? unreadMessages : 0;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2 px-6 py-3 border-b-2 transition-all duration-200 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600 bg-gradient-to-b from-blue-50 to-transparent font-medium'
                      : 'border-transparent text-gray-600 hover:text-blue-600 hover:bg-gray-50/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                  {unreadCount > 0 && (
                    <Badge className="ml-1 h-5 min-w-[20px] flex items-center justify-center px-1.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-xs shadow-sm">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 md:p-6">
        {activeTab === 'overview' && <SuperAdminDashboardOverview />}
        {activeTab === 'manage-admins' && <AdminManagement />}
        {activeTab === 'analytics' && <AnalyticsMap />}
        
        {/* Institutions Tab */}
        {activeTab === 'institutions' && <InstitutionDataView />}
        
        {/* Upload Data - removed notification center sidebar */}
        {activeTab === 'bulk-data' && <BulkDataManager />}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div>
            <div className="mb-6">
              <h2 className="text-gray-900 mb-2">Notification Center</h2>
              <p className="text-gray-600">
                Send notifications to admins, institutions, and other stakeholders
              </p>
            </div>
            <NotificationManagement />
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div>
            <div className="mb-6">
              <h2 className="text-gray-900 mb-2">Chat with Admins</h2>
              <p className="text-gray-600">
                Communicate directly with state admins across India
              </p>
            </div>
            <ChatModule />
          </div>
        )}
        
        {activeTab === 'profile' && (
          <div>
            <div className="mb-6">
              <h2 className="text-gray-900 mb-2">Profile Settings</h2>
              <p className="text-gray-600">
                Manage your profile information and security settings
              </p>
            </div>
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full max-w-2xl grid-cols-3 mb-6">
                <TabsTrigger value="profile">Edit Profile</TabsTrigger>
                <TabsTrigger value="password">Change Password</TabsTrigger>
                <TabsTrigger value="logout">Logout</TabsTrigger>
              </TabsList>
              <TabsContent value="profile">
                <ProfileScreen />
              </TabsContent>
              <TabsContent value="password">
                <ChangePasswordScreen />
              </TabsContent>
              <TabsContent value="logout">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-2xl">
                  <div className="text-center">
                    <LogOut className="w-16 h-16 text-red-600 mx-auto mb-4" />
                    <h3 className="text-gray-900 mb-2">Logout Confirmation</h3>
                    <p className="text-gray-600 mb-6">
                      Are you sure you want to logout from your account?
                    </p>
                    <div className="flex gap-4 justify-center">
                      <button
                        onClick={onLogout}
                        className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Yes, Logout
                      </button>
                      <button
                        onClick={() => setActiveTab('overview')}
                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* AI Chatbot Modal */}
      {isAIChatbotOpen && (
        <AIChatbot onClose={() => setIsAIChatbotOpen(false)} userRole="superadmin" />
      )}
    </div>
  );
}