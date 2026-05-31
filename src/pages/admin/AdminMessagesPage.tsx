import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Mail, CheckCircle, MessageCircle, Archive, ChevronDown } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { contactApi } from '../../utils/api';
import toast from 'react-hot-toast';

const statusStyles: Record<string, string> = {
  unread: 'bg-blue-50 text-blue-700 border-blue-100',
  read: 'bg-slate-50 text-slate-600 border-slate-200',
  replied: 'bg-green-50 text-green-700 border-green-100',
  archived: 'bg-gray-50 text-gray-500 border-gray-100',
};

const AdminMessagesPage: React.FC = () => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState('');

  const fetchMessages = () => {
    setLoading(true);
    contactApi.getMessages({ limit: 50, ...(filterStatus ? { status: filterStatus } : {}) })
      .then(r => { setMessages(r.data.messages); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load messages'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchMessages, [filterStatus]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await contactApi.updateMessageStatus(id, status);
      setMessages(msgs => msgs.map(m => m.id === id ? { ...m, status } : m));
      if (selected?.id === id) setSelected((s: any) => ({ ...s, status }));
      toast.success('Status updated');
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">{t('admin.messages')}</h1>
            <p className="text-slate-500 text-sm">{total} total messages</p>
          </div>
          <div className="flex gap-2">
            {['', 'unread', 'read', 'replied', 'archived'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filterStatus === s ? 'bg-primary-500 text-white' : 'bg-white text-slate-600 hover:text-primary-600 border border-slate-200'
                }`}
              >
                {s || 'All'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Message list */}
          <div className="lg:col-span-2 space-y-2">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-20 bg-white rounded-xl shimmer" />
              ))
            ) : messages.length === 0 ? (
              <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-100">
                <Mail size={32} className="mx-auto mb-2 opacity-30" />
                <p>No messages found</p>
              </div>
            ) : messages.map((msg, i) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => { setSelected(msg); updateStatus(msg.id, msg.status === 'unread' ? 'read' : msg.status); }}
                className={`p-4 bg-white rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                  selected?.id === msg.id ? 'border-primary-200 shadow-md bg-primary-50/30' : 'border-slate-100'
                } ${msg.status === 'unread' ? 'border-l-4 border-l-primary-400' : ''}`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    {msg.status === 'unread' && <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0" />}
                    <span className="font-medium text-slate-900 text-sm truncate">{msg.name}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs border shrink-0 ${statusStyles[msg.status]}`}>
                    {msg.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500 truncate mb-1">{msg.email}</div>
                <div className="text-sm text-slate-600 truncate font-medium">{msg.subject || 'No subject'}</div>
                <div className="text-xs text-slate-400 mt-1">{new Date(msg.created_at).toLocaleDateString()}</div>
              </motion.div>
            ))}
          </div>

          {/* Message detail */}
          <div className="lg:col-span-3">
            {selected ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm h-full flex flex-col"
              >
                <div className="p-6 border-b border-slate-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="font-semibold text-slate-900 text-lg">{selected.subject || 'No subject'}</h2>
                      <div className="text-sm text-slate-500 mt-1">
                        From: <strong>{selected.name}</strong> &lt;{selected.email}&gt;
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{new Date(selected.created_at).toLocaleString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStatus(selected.id, 'replied')}
                        className="p-2 rounded-lg hover:bg-green-50 text-slate-400 hover:text-green-500 transition-all"
                        title="Mark as replied"
                      >
                        <CheckCircle size={16} />
                      </button>
                      <button
                        onClick={() => updateStatus(selected.id, 'archived')}
                        className="p-2 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-all"
                        title="Archive"
                      >
                        <Archive size={16} />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-6 flex-1">
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                </div>
                <div className="p-6 border-t border-slate-100">
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${selected.subject || 'Your message'}`}
                    className="btn-primary rounded-xl flex items-center justify-center gap-2 text-sm py-2.5"
                    onClick={() => updateStatus(selected.id, 'replied')}
                  >
                    <MessageCircle size={15} /> Reply via Email
                  </a>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm h-64 flex flex-col items-center justify-center text-slate-400">
                <Mail size={40} className="mb-3 opacity-20" />
                <p className="text-sm">Select a message to read</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminMessagesPage;
