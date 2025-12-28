import { useState } from 'react';
import { X, Send, User, Shield } from 'lucide-react';

interface Message {
  id: string;
  sender: 'admin' | 'super-admin';
  text: string;
  timestamp: string;
}

interface ChatPanelProps {
  onClose: () => void;
}

export function ChatPanel({ onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'super-admin',
      text: 'Hello! How can I assist you today?',
      timestamp: '10:30 AM',
    },
    {
      id: '2',
      sender: 'admin',
      text: 'I need help with the recent data upload for Dantewada district.',
      timestamp: '10:32 AM',
    },
    {
      id: '3',
      sender: 'super-admin',
      text: 'I can help you with that. Let me check the upload logs. Can you provide the upload date?',
      timestamp: '10:33 AM',
    },
  ]);

  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      sender: 'admin',
      text: newMessage,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, message]);
    setNewMessage('');

    // Simulate super admin response
    setTimeout(() => {
      const response: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'super-admin',
        text: 'I\'ve received your message. Let me look into that for you.',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, response]);
    }, 2000);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-30 z-40"
        onClick={onClose}
      />

      {/* Chat Panel */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3>Super Admin Chat</h3>
              <p className="text-xs text-blue-100">Direct support channel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.sender === 'admin' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === 'admin' ? 'bg-blue-100' : 'bg-purple-100'
              }`}>
                {message.sender === 'admin' ? (
                  <User className="w-5 h-5 text-blue-600" />
                ) : (
                  <Shield className="w-5 h-5 text-purple-600" />
                )}
              </div>
              <div className={`max-w-[70%] ${message.sender === 'admin' ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`rounded-lg p-3 ${
                  message.sender === 'admin' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-white border border-gray-200 text-gray-900'
                }`}>
                  <p className="text-sm">{message.text}</p>
                </div>
                <span className="text-xs text-gray-500 mt-1">{message.timestamp}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 p-4 bg-white">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2">Messages are sent directly to the Super Admin</p>
        </div>
      </div>
    </>
  );
}
