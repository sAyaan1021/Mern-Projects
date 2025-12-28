import { useState } from 'react';
import { Bell, Menu, GraduationCap, Bot, X } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
  role: 'school' | 'institution';
}

interface Notification {
  id: number;
  title: string;
  message: string;
  from: 'superadmin' | 'admin';
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: 1,
    title: 'System Maintenance',
    message: 'Scheduled system maintenance on Dec 1st from 2 AM to 4 AM',
    from: 'superadmin',
    time: '2 hours ago',
    read: false
  },
  {
    id: 2,
    title: 'New Policy Update',
    message: 'Updated attendance policy has been published. Please review.',
    from: 'admin',
    time: '5 hours ago',
    read: false
  },
  {
    id: 3,
    title: 'Data Backup Complete',
    message: 'Weekly data backup completed successfully',
    from: 'superadmin',
    time: '1 day ago',
    read: true
  },
  {
    id: 4,
    title: 'Exam Schedule Released',
    message: 'Final examination schedule for December 2025 is now available',
    from: 'admin',
    time: '2 days ago',
    read: true
  },
];

export function Navbar({ onToggleSidebar, role }: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [aiMessage, setAiMessage] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50 shadow-sm">
        <div className="flex items-center justify-between px-4 md:px-6 h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={onToggleSidebar}
              className="md:hidden p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
            >
              <Menu size={24} className="text-gray-600" />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500 rounded-xl">
                <GraduationCap size={24} className="text-white" />
              </div>
              <span className="hidden sm:block text-gray-800">
                {role === 'school' ? 'Prestige School' : 'Prestige Institution'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* AI Assistant Button */}
            <button 
              onClick={() => setShowAIAssistant(!showAIAssistant)}
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:opacity-90 active:scale-95 transition shadow-sm"
            >
              <Bot size={20} />
              <span className="hidden sm:inline text-sm">AI Assistant</span>
            </button>

            {/* Notifications Button */}
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition"
            >
              <Bell size={20} className="text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowNotifications(false)}
          ></div>
          <div className="fixed top-16 right-4 md:right-6 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div>
                <h3 className="text-gray-800">Notifications</h3>
                <p className="text-xs text-gray-500 mt-1">{unreadCount} unread messages</p>
              </div>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead}
                  className="text-xs text-blue-600 hover:text-blue-700 active:scale-95 transition"
                >
                  Mark all read
                </button>
              )}
            </div>
            
            <div className="overflow-y-auto flex-1">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Bell size={48} className="mx-auto mb-3 text-gray-300" />
                  <p>No notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id}
                      onClick={() => markAsRead(notification.id)}
                      className={`p-4 hover:bg-gray-50 cursor-pointer transition ${
                        !notification.read ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className={`text-sm ${!notification.read ? 'text-gray-800' : 'text-gray-700'}`}>
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{notification.message}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className={`px-2 py-0.5 rounded ${
                          notification.from === 'superadmin' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {notification.from}
                        </span>
                        <span>•</span>
                        <span>{notification.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* AI Assistant Panel */}
      {showAIAssistant && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowAIAssistant(false)}
          ></div>
          <div className="fixed top-16 right-4 md:right-6 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
                  <Bot size={18} className="text-white" />
                </div>
                <div>
                  <h3 className="text-gray-800">AI Assistant</h3>
                  <p className="text-xs text-gray-500">Ask me anything</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAIAssistant(false)}
                className="p-1 hover:bg-white/50 rounded-lg transition active:scale-95"
              >
                <X size={18} className="text-gray-600" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Welcome Message */}
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="flex-1">
                  <div className="bg-gray-50 rounded-xl rounded-tl-none p-3">
                    <p className="text-sm text-gray-800">
                      Hello! I'm your AI assistant. I can help you with:
                    </p>
                    <ul className="text-sm text-gray-600 mt-2 space-y-1">
                      <li>• Finding student or teacher information</li>
                      <li>• Generating reports and analytics</li>
                      <li>• Answering questions about the system</li>
                      <li>• Providing quick statistics</li>
                    </ul>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Just now</p>
                </div>
              </div>

              {/* Suggested Questions */}
              <div className="space-y-2">
                <p className="text-xs text-gray-500">Quick questions:</p>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    'Show attendance summary',
                    'Top performing students',
                    'Teacher workload report',
                    'Department statistics'
                  ].map((question, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setAiMessage(question)}
                      className="text-left text-sm px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 active:scale-95 transition"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiMessage}
                  onChange={(e) => setAiMessage(e.target.value)}
                  placeholder="Type your question..."
                  className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && aiMessage.trim()) {
                      // Handle send message
                      setAiMessage('');
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    if (aiMessage.trim()) {
                      // Handle send message
                      setAiMessage('');
                    }
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:opacity-90 active:scale-95 transition disabled:opacity-50"
                  disabled={!aiMessage.trim()}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
