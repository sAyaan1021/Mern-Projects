import { useState } from 'react';
import { Bot, Send, Sparkles, TrendingUp, Users, School, AlertCircle, X } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

interface AIChatbotProps {
  onClose: () => void;
  userRole?: string;
}

export default function AIChatbot({ onClose, userRole }: AIChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your AI Assistant for the Unified Education Platform. I can help you with analytics insights, data queries, admin management, and platform guidance. How can I assist you today?',
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const quickActions = [
    { icon: TrendingUp, label: 'Show top performing states', query: 'What are the top performing states by ASER score?' },
    { icon: Users, label: 'Admin summary', query: 'Give me a summary of all state admins' },
    { icon: School, label: 'Institution statistics', query: 'What are the overall institution statistics?' },
    { icon: AlertCircle, label: 'System status', query: 'What is the current system status?' },
  ];

  const getAIResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('top') && (lowerMessage.includes('state') || lowerMessage.includes('aser'))) {
      return 'Based on the current data, the top performing states by ASER score are:\n\n1. Kerala - 93.5%\n2. Tamil Nadu - 91.2%\n3. Maharashtra - 89.8%\n4. Karnataka - 88.5%\n5. Gujarat - 87.3%\n\nThese states show excellent performance in Annual Status of Education Report metrics. Would you like me to provide more detailed analytics for any specific state?';
    }

    if (lowerMessage.includes('admin') && lowerMessage.includes('summary')) {
      return 'Here\'s a summary of state admins:\n\n• Total Active Admins: Based on your created accounts\n• Most Recent Creation: Check Manage Admins section\n• Permissions Distribution:\n  - View Analytics: Majority enabled\n  - Export Data: Most admins have access\n  - Manage States: Limited access\n  - Upload Data: Widely enabled\n\nYou can view detailed admin information in the Manage Admins section.';
    }

    if (lowerMessage.includes('institution') && lowerMessage.includes('statistic')) {
      return 'Overall Institution Statistics:\n\n• Government Schools: 68% of all institutions\n• Private Schools: 22% of all institutions\n• Government Colleges: 6% of all institutions\n• Private Colleges: 4% of all institutions\n\n• Average GER (Gross Enrollment Ratio): 92%\n• Average ASER Score: 75%\n• Total Student Enrollment: Varies by state\n\nWould you like specific data for any particular state or institution type?';
    }

    if (lowerMessage.includes('system') && lowerMessage.includes('status')) {
      return '✅ System Status: All systems operational\n\n• Database: Connected and synchronized\n• State Data: Up to date\n• Admin Accounts: Active and functional\n• Analytics Engine: Running smoothly\n• Export Functions: Available\n• Notification System: Operational\n\nLast System Check: ' + new Date().toLocaleString() + '\n\nAll features are working as expected. No issues detected.';
    }

    if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
      return 'I can assist you with:\n\n📊 Analytics & Insights\n- State-wise performance analysis\n- ASER and GER statistics\n- Institution distribution data\n\n👥 Admin Management\n- Admin account summaries\n- Permission guidance\n- State assignments\n\n📈 Data Queries\n- Export instructions\n- Data upload guidance\n- Bulk operations help\n\n🔔 Notifications\n- Sending notifications to admins\n- Managing alerts\n\n🎯 Platform Navigation\n- Feature explanations\n- Best practices\n\nJust ask me anything about the platform!';
    }

    if (lowerMessage.includes('export') || lowerMessage.includes('download')) {
      return 'To export data:\n\n1. Dashboard Overview: Click "Export Overview" button for Excel export with all statistics\n2. Analytics & Map: Use "Export Analytics" for CSV export of state data\n3. Admin Data: Available through Manage Admins section\n\nExported files include:\n- Summary statistics\n- State-wise data\n- Institution details\n- Performance metrics\n\nAll exports are timestamped for easy tracking.';
    }

    if (lowerMessage.includes('ger') || lowerMessage.includes('gross enrollment')) {
      return 'GER (Gross Enrollment Ratio) Information:\n\nThe Gross Enrollment Ratio measures the enrollment capacity across educational institutions. \n\n• Overall India GER: ~92%\n• Target: Reach 95% by next academic year\n• Top States: Kerala (96%), Tamil Nadu (94%)\n\nGER is calculated as: (Total Enrollment / Population of Age Group) × 100\n\nHigher GER indicates better access to education. Would you like state-specific GER data?';
    }

    if (lowerMessage.includes('notification') || lowerMessage.includes('send message')) {
      return 'To send notifications:\n\n1. Go to "Upload Data" tab - Notification Center is on the right\n2. Select recipient type:\n   - State Admins\n   - Institutions\n   - Schools\n   - Teachers\n   - Students\n3. Choose notification type (Info, Warning, Success, Error)\n4. Write your message and click send\n\nNotifications are delivered instantly and tracked for confirmation.';
    }

    // Default response
    return 'I understand your query about "' + userMessage + '". I\'m here to help with:\n\n• Analytics and statistics\n• Admin management guidance\n• Data export instructions\n• System status and features\n• Platform navigation help\n\nCould you please provide more specific details about what you\'d like to know? Or try one of the quick action buttons below!';
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages([...messages, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getAIResponse(input),
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickAction = (query: string) => {
    setInput(query);
    setTimeout(() => handleSend(), 100);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-50 rounded-xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-white">AI Assistant</h2>
              <p className="text-blue-100">Powered by Advanced Analytics</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Chat Area */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Messages */}
                <div className="h-[500px] overflow-y-auto p-6 space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-4 ${
                          message.sender === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        {message.sender === 'ai' && (
                          <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                            <span className="text-blue-600">AI Assistant</span>
                          </div>
                        )}
                        <p className="whitespace-pre-line">{message.text}</p>
                        <p className={`text-xs mt-2 ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                          </div>
                          <span className="text-gray-600">AI is thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="border-t border-gray-200 p-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Ask me anything about the platform..."
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim()}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  {quickActions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={index}
                        onClick={() => handleQuickAction(action.query)}
                        className="w-full flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-blue-50 hover:border-blue-200 border border-gray-200 transition-colors text-left"
                      >
                        <Icon className="w-5 h-5 text-blue-600" />
                        <span className="text-gray-700">{action.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h4 className="text-gray-900 mb-3">AI Capabilities</h4>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600">•</span>
                      <span>Real-time data analysis</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600">•</span>
                      <span>State performance insights</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600">•</span>
                      <span>Admin management help</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600">•</span>
                      <span>Data export guidance</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600">•</span>
                      <span>Platform navigation</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}