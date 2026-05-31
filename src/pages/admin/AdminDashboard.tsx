import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FileText, Users, MessageSquare, Bell, TrendingUp, Eye } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { contactApi } from '../../utils/api';

const StatCard: React.FC<{ icon: React.ElementType; label: string; value: string | number; sub?: string; color: string; delay?: number }> = ({
  icon: Icon, label, value, sub, color, delay = 0
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
        <Icon size={20} className="text-white" />
      </div>
      {sub && <span className="text-xs text-green-500 font-medium bg-green-50 px-2 py-1 rounded-full">{sub}</span>}
    </div>
    <div className="text-3xl font-bold text-slate-900 mb-1">{value}</div>
    <div className="text-sm text-slate-500">{label}</div>
  </motion.div>
);

const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contactApi.getStats()
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">{t('admin.dashboard')}</h1>
          <p className="text-slate-500 text-sm">Welcome back! Here's what's happening.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1,2,3,4].map(i => <div key={i} className="h-36 bg-white rounded-2xl shimmer" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              icon={FileText}
              label={t('admin.totalPosts')}
              value={stats?.posts?.total || 0}
              sub={`${stats?.posts?.published || 0} published`}
              color="from-primary-500 to-primary-600"
              delay={0}
            />
            <StatCard
              icon={Users}
              label={t('admin.totalUsers')}
              value={stats?.users?.total || 0}
              color="from-violet-500 to-violet-600"
              delay={0.1}
            />
            <StatCard
              icon={MessageSquare}
              label={t('admin.messages')}
              value={stats?.contacts?.total || 0}
              sub={`${stats?.contacts?.unread || 0} unread`}
              color="from-accent-500 to-accent-600"
              delay={0.2}
            />
            <StatCard
              icon={Bell}
              label={t('admin.subscribers')}
              value={stats?.subscribers?.total || 0}
              color="from-emerald-500 to-emerald-600"
              delay={0.3}
            />
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 md:col-span-2"
          >
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <TrendingUp size={18} className="text-primary-500" /> Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'New Blog Post', href: '/admin/posts/new', color: 'bg-primary-50 text-primary-700 border-primary-100' },
                { label: 'View Messages', href: '/admin/messages', color: 'bg-violet-50 text-violet-700 border-violet-100' },
                { label: 'Manage Users', href: '/admin/users', color: 'bg-accent-50 text-accent-700 border-accent-100' },
                { label: 'View Subscribers', href: '/admin/subscribers', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
              ].map(action => (
                <a
                  key={action.href}
                  href={action.href}
                  className={`flex items-center justify-center p-4 rounded-xl border text-sm font-medium transition-all hover:shadow-md ${action.color}`}
                >
                  {action.label}
                </a>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-primary-600 to-accent-600 rounded-2xl p-6 text-white shadow-lg"
          >
            <h2 className="font-semibold mb-2">🚀 Site Status</h2>
            <p className="text-white/80 text-sm mb-4">Everything is running smoothly.</p>
            <div className="space-y-2">
              {['API Server', 'Database', 'CDN'].map(service => (
                <div key={service} className="flex items-center justify-between">
                  <span className="text-sm text-white/80">{service}</span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-white/70">Online</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
