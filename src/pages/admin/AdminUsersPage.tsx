import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Users, Shield, User, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { adminApi } from '../../utils/api';
import { useAuthStore } from '../../store/auth.store';
import toast from 'react-hot-toast';

const AdminUsersPage: React.FC = () => {
  const { t } = useTranslation();
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchUsers = () => {
    setLoading(true);
    adminApi.getUsers({ limit: 50 })
      .then(r => { setUsers(r.data.users); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchUsers, []);

  const toggleActive = async (user: any) => {
    if (user.id === currentUser?.id) { toast.error("Can't deactivate yourself"); return; }
    try {
      await adminApi.updateUser(user.id, { ...user, is_active: !user.is_active });
      setUsers(us => us.map(u => u.id === user.id ? { ...u, is_active: !u.is_active } : u));
      toast.success('User updated');
    } catch { toast.error('Update failed'); }
  };

  const toggleRole = async (user: any) => {
    if (user.id === currentUser?.id) { toast.error("Can't change your own role"); return; }
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await adminApi.updateUser(user.id, { ...user, role: newRole });
      setUsers(us => us.map(u => u.id === user.id ? { ...u, role: newRole } : u));
      toast.success('Role updated');
    } catch { toast.error('Update failed'); }
  };

  const deleteUser = async (id: string) => {
    if (id === currentUser?.id) { toast.error("Can't delete yourself"); return; }
    if (!window.confirm('Delete this user?')) return;
    try {
      await adminApi.deleteUser(id);
      setUsers(us => us.filter(u => u.id !== id));
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">{t('admin.users')}</h1>
            <p className="text-slate-500 text-sm">{total} registered users</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-16 bg-white rounded-xl shimmer" />)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Language</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {users.map((u, i) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-900">{u.name}</div>
                            <div className="text-xs text-slate-500">{u.email}</div>
                          </div>
                          {u.id === currentUser?.id && (
                            <span className="text-xs bg-primary-50 text-primary-600 px-2 py-0.5 rounded-full border border-primary-100">You</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleRole(u)}
                          className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border transition-all hover:shadow-sm ${
                            u.role === 'admin'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-primary-50 hover:text-primary-600'
                          }`}
                        >
                          {u.role === 'admin' ? <Shield size={11} /> : <User size={11} />}
                          {u.role}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 font-mono uppercase">
                        {u.preferred_language === 'ja' ? '🇯🇵 JA' : '🇺🇸 EN'}
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => toggleActive(u)} className="flex items-center gap-1">
                          {u.is_active
                            ? <ToggleRight size={20} className="text-green-500" />
                            : <ToggleLeft size={20} className="text-slate-300" />}
                          <span className={`text-xs font-medium ${u.is_active ? 'text-green-600' : 'text-slate-400'}`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end">
                          <button
                            onClick={() => deleteUser(u.id)}
                            disabled={u.id === currentUser?.id}
                            className="p-2 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminUsersPage;
