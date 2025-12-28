import { X, Send, User, Crown, Paperclip, MoreVertical } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface SuperAdminChatProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: number;
  text: string;
  sender: 'admin' | 'superadmin';
  timestamp: Date;
  read: boolean;
}

export function SuperAdminChat({ isOpen, onClose }: SuperAdminChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I hope Bihar's education initiatives are going well. Do you have any questions about the new policy updates?",
      sender: 'superadmin',
      timestamp: new Date(Date.now() - 3600000),
      read: true,
    },
    {
      id: 2,
      text: "Hi! Yes, everything is progressing well. I wanted to discuss the digital infrastructure budget allocation for rural districts.",
      sender: 'admin',
      timestamp: new Date(Date.now() - 3000000),
      read: true,
    },
    {
      id: 3,
      text: "That's great to hear! The budget committee has approved your proposal. You should see it reflected in next quarter's allocation.",
      sender: 'superadmin',
      timestamp: new Date(Date.now() - 1800000),
      read: true,
    },
    {
      id: 4,
      text: "Excellent news! Also, I noticed some districts need additional support for teacher training programs. Can we schedule a meeting?",
      sender: 'admin',
      timestamp: new Date(Date.now() - 900000),
      read: true,
    },
    {
      id: 5,
      text: "Absolutely! I'll send you a calendar invite for next week. We can discuss the training programs and resource allocation.",
      sender: 'superadmin',
      timestamp: new Date(Date.now() - 300000),
      read: false,
    },
    {
      id: 6,
      text: "The Q4 performance reports show significant improvement in Patna district. Great work!",
      sender: 'superadmin',
      timestamp: new Date(Date.now() - 60000),
      read: false,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      // Mark all messages as read when chat is opened
      setMessages(prev => prev.map(msg => ({ ...msg, read: true })));
    }
  }, [isOpen]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputValue,
      sender: 'admin',
      timestamp: new Date(),
      read: true,
    };

    setMessages([...messages, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate Super Admin response
    setTimeout(() => {
      const superAdminMessage: Message = {
        id: messages.length + 2,
        text: generateSuperAdminResponse(inputValue),
        sender: 'superadmin',
        timestamp: new Date(),
        read: true,
      };
      setMessages((prev) => [...prev, superAdminMessage]);
      setIsTyping(false);
    }, 2000);
  };

  const generateSuperAdminResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes('meeting') || lowerInput.includes('schedule')) {
      return "I'll coordinate with my team and send you available time slots. Does Thursday or Friday work better for you?";
    } else if (lowerInput.includes('budget') || lowerInput.includes('fund')) {
      return "Let me review the current allocations. I'll get back to you with detailed breakdown and available funding within 24 hours.";
    } else if (lowerInput.includes('training') || lowerInput.includes('teacher')) {
      return "Teacher training is a priority. We have new partnership programs with educational institutes that might help. Would you like more information?";
    } else if (lowerInput.includes('data') || lowerInput.includes('report')) {
      return "Thank you for keeping the data updated. The reports look comprehensive. Keep up the excellent work!";
    } else if (lowerInput.includes('help') || lowerInput.includes('support')) {
      return "Of course! I'm here to support you. Please share the specific challenges you're facing, and we'll work on solutions together.";
    } else if (lowerInput.includes('thank')) {
      return "You're welcome! Your dedication to improving education in Bihar is truly commendable. Keep up the great work!";
    } else {
      return "Thank you for reaching out. I've noted your concern and will review it with the team. I'll update you with our recommendations shortly.";
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-4 pointer-events-none">
      <div className="w-full max-w-2xl h-[650px] bg-white rounded-2xl shadow-2xl flex flex-col pointer-events-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-t-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-purple-600 rounded-full"></div>
            </div>
            <div>
              <h3 className="text-white font-semibold">Super Admin</h3>
              <p className="text-purple-100 text-xs">Central Education Board • Online</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors">
              <MoreVertical className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.sender === 'admin' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === 'superadmin' ? 'bg-purple-600' : 'bg-blue-600'
              }`}>
                {message.sender === 'superadmin' ? (
                  <Crown className="w-4 h-4 text-white" />
                ) : (
                  <User className="w-4 h-4 text-white" />
                )}
              </div>
              <div className={`flex flex-col max-w-[70%] ${message.sender === 'admin' ? 'items-end' : ''}`}>
                <div
                  className={`rounded-2xl px-4 py-2 ${
                    message.sender === 'superadmin'
                      ? 'bg-white text-gray-800 shadow-sm'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                </div>
                <span className="text-xs text-gray-500 mt-1 px-2">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {message.sender === 'admin' && (
                    <span className="ml-1">{message.read ? '✓✓' : '✓'}</span>
                  )}
                </span>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
                <Crown className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white rounded-2xl px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 bg-white rounded-b-2xl">
          <div className="flex items-center gap-2 mb-2">
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Direct communication with Central Education Board
          </p>
        </div>
      </div>
    </div>
  );
}