import { useState, useEffect } from 'react';
import { Mail, CheckCircle, Trash2, X, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../store/auth';

export default function ContactMessagesManager() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const token = useAuthStore(state => state.token) || localStorage.getItem('token');

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/contact/admin', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch messages');
      const data = await res.json();
      setMessages(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [token]);

  const markAsRead = async (id: number) => {
    try {
      const res = await fetch(`/api/contact/admin/${id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to update status');
      setMessages(messages.map(m => m.id === id ? { ...m, isRead: true } : m));
      toast.success('Message marked as read');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const deleteMessage = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      const res = await fetch(`/api/contact/admin/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete message');
      setMessages(messages.filter(m => m.id !== id));
      toast.success('Message deleted successfully');
      if (selectedMessage?.id === id) setSelectedMessage(null);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const viewMessage = (msg: any) => {
    setSelectedMessage(msg);
    if (!msg.isRead) {
      markAsRead(msg.id);
    }
  };

  if (loading) return <div className="p-8">Loading messages...</div>;

  return (
    <div className="p-4 sm:p-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Contact Messages</h2>
      </div>

      <div className="bg-white rounded-lg shadow border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Sender</th>
                <th className="p-4 font-medium">Subject</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No contact messages found.
                  </td>
                </tr>
              ) : (
                messages.map((msg) => (
                  <tr key={msg.id} className={`border-b border-slate-100 hover:bg-slate-50 ${!msg.isRead ? 'bg-blue-50/30' : ''}`}>
                    <td className="p-4">
                      {!msg.isRead ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          New
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                          Read
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-slate-600 whitespace-nowrap">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-slate-900">{msg.name}</div>
                      <div className="text-sm text-slate-500">{msg.email}</div>
                    </td>
                    <td className="p-4 text-slate-700 max-w-xs truncate">
                      {msg.subject || 'No Subject'}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => viewMessage(msg)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                          title="View Message"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => deleteMessage(msg.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Message Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h3 className="text-xl font-bold">Message Details</h3>
              <button onClick={() => setSelectedMessage(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">From</p>
                  <p className="font-semibold">{selectedMessage.name}</p>
                  <p className="text-blue-600 text-sm"><a href={`mailto:${selectedMessage.email}`}>{selectedMessage.email}</a></p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 mb-1">Date Received</p>
                  <p>{new Date(selectedMessage.createdAt).toLocaleString()}</p>
                  {selectedMessage.phone && (
                    <>
                      <p className="text-sm font-medium text-slate-500 mb-1 mt-2">Phone</p>
                      <p>{selectedMessage.phone}</p>
                    </>
                  )}
                </div>
              </div>
              
              <div className="mb-2">
                <p className="text-sm font-medium text-slate-500 mb-1">Subject</p>
                <p className="font-semibold text-lg">{selectedMessage.subject || 'No Subject'}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-slate-500 mb-2">Message</p>
                <div className="bg-slate-50 p-4 rounded-lg text-slate-700 whitespace-pre-wrap leading-relaxed border border-slate-100">
                  {selectedMessage.message}
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-200 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedMessage(null)} 
                className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
              >
                Close
              </button>
              <a 
                href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject || 'Your Inquiry')}`}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
              >
                <Mail className="w-4 h-4" /> Reply via Email
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
