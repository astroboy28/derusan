import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Bell, Download, Search } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { contactApi } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminSubscribersPage: React.FC = () => {
  const { t } = useTranslation();
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    contactApi.getSubscribers({ limit: 100 })
      .then(r => { setSubscribers(r.data.subscribers); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load subscribers'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = subscribers.filter(s =>
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    (s.name && s.name.toLowerCase().includes(search.toLowerCase()))
  );

  const exportCSV = () => {
    const rows = [['Email', 'Name', 'Language', 'Status', 'Date'], ...filtered.map(s => [
      s.email, s.name || '', s.preferred_language, s.is_active ? 'Active' : 'Unsubscribed',
      new Date(s.subscribed_at).toLocaleDateString()
    ])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subscribers.csv';
    a.click();
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">{t('admin.subscribers')}</h1>
            <p className="text-slate-500 text-sm">
              {subscribers.filter(s => s.is_active).length} active / {total} total
            </p>
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium text-sm hover:border-primary-300 hover:text-primary-600 transition-all bg-white"
          >
            <Download size={15} /> Export CSV
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search subscribers..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          />
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 10 }).map((_, i) => <div key={i} className="h-14 bg-white rounded-xl shimmer" />)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Language</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subscribed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map((sub, i) => (
                    <motion.tr
                      key={sub.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Bell size={13} className="text-primary-400" />
                          <span className="text-sm text-slate-900">{sub.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{sub.name || '—'}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono uppercase text-slate-500">
                          {sub.preferred_language === 'ja' ? '🇯🇵 JA' : '🇺🇸 EN'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          sub.is_active
                            ? 'bg-green-50 text-green-700 border-green-100'
                            : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}>
                          {sub.is_active ? 'Active' : 'Unsubscribed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">
                        {new Date(sub.subscribed_at).toLocaleDateString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div className="text-center py-16 text-slate-400">
                  <Bell size={32} className="mx-auto mb-2 opacity-20" />
                  <p>No subscribers found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminSubscribersPage;
