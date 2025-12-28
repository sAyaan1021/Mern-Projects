import { X, Send, Building2, School } from 'lucide-react';
import { useState } from 'react';

interface SendNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SendNotificationModal({ isOpen, onClose }: SendNotificationModalProps) {
  const [notificationData, setNotificationData] = useState({
    recipients: 'all',
    recipientType: 'institution',
    title: '',
    message: '',
    priority: 'normal',
  });
  const [sendStatus, setSendStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  const handleSend = () => {
    setSendStatus('sending');
    setTimeout(() => {
      setSendStatus('success');
      setTimeout(() => {
        setSendStatus('idle');
        setNotificationData({
          recipients: 'all',
          recipientType: 'institution',
          title: '',
          message: '',
          priority: 'normal',
        });
        onClose();
      }, 1500);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Send Notification</h2>
            <p className="text-sm text-gray-500 mt-1">Notify institutions and schools in your state</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Recipient Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Recipient Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setNotificationData({ ...notificationData, recipientType: 'institution' })}
                className={`flex items-center gap-3 p-4 border-2 rounded-lg transition-all ${
                  notificationData.recipientType === 'institution'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  notificationData.recipientType === 'institution'
                    ? 'bg-blue-600'
                    : 'bg-gray-100'
                }`}>
                  <Building2 className={`w-5 h-5 ${
                    notificationData.recipientType === 'institution'
                      ? 'text-white'
                      : 'text-gray-600'
                  }`} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">Institutions</p>
                  <p className="text-xs text-gray-500">Colleges & Universities</p>
                </div>
              </button>

              <button
                onClick={() => setNotificationData({ ...notificationData, recipientType: 'school' })}
                className={`flex items-center gap-3 p-4 border-2 rounded-lg transition-all ${
                  notificationData.recipientType === 'school'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  notificationData.recipientType === 'school'
                    ? 'bg-blue-600'
                    : 'bg-gray-100'
                }`}>
                  <School className={`w-5 h-5 ${
                    notificationData.recipientType === 'school'
                      ? 'text-white'
                      : 'text-gray-600'
                  }`} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">Schools</p>
                  <p className="text-xs text-gray-500">Primary & Secondary</p>
                </div>
              </button>
            </div>
          </div>

          {/* Recipients */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Send To
            </label>
            <select
              value={notificationData.recipients}
              onChange={(e) => setNotificationData({ ...notificationData, recipients: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All {notificationData.recipientType === 'institution' ? 'Institutions' : 'Schools'} in Bihar</option>
              <option value="district">Specific District</option>
              <option value="selected">Selected Recipients</option>
            </select>
          </div>

          {notificationData.recipients === 'district' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select District
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Choose a district</option>
                <option value="patna">Patna</option>
                <option value="gaya">Gaya</option>
                <option value="muzaffarpur">Muzaffarpur</option>
                <option value="darbhanga">Darbhanga</option>
                <option value="bhagalpur">Bhagalpur</option>
              </select>
            </div>
          )}

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority Level
            </label>
            <div className="flex gap-3">
              {['normal', 'high', 'urgent'].map((priority) => (
                <button
                  key={priority}
                  onClick={() => setNotificationData({ ...notificationData, priority })}
                  className={`flex-1 px-4 py-2 text-sm rounded-lg border-2 transition-colors capitalize ${
                    notificationData.priority === priority
                      ? priority === 'urgent'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : priority === 'high'
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notification Title
            </label>
            <input
              type="text"
              value={notificationData.title}
              onChange={(e) => setNotificationData({ ...notificationData, title: e.target.value })}
              placeholder="Enter notification title"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={notificationData.message}
              onChange={(e) => setNotificationData({ ...notificationData, message: e.target.value })}
              placeholder="Enter your message..."
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              {notificationData.message.length} / 500 characters
            </p>
          </div>

          {/* Preview */}
          {notificationData.title && notificationData.message && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-2">Preview:</p>
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    {notificationData.recipientType === 'institution' ? (
                      <Building2 className="w-5 h-5 text-blue-600" />
                    ) : (
                      <School className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900">{notificationData.title}</h4>
                    <p className="text-xs text-gray-500 mt-1">From: Bihar State Admin</p>
                    <p className="text-sm text-gray-600 mt-2">{notificationData.message}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!notificationData.title || !notificationData.message || sendStatus === 'sending'}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {sendStatus === 'sending' ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Sending...
              </>
            ) : sendStatus === 'success' ? (
              <>
                <Send className="w-4 h-4" />
                Sent!
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send Notification
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
