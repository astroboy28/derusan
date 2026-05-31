import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wrench, Save } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { adminApi } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminServicesPage: React.FC = () => {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [editing, setEditing] = useState<any>(null);

  useEffect(() => {
    adminApi.getServices()
      .then(r => setServices(r.data))
      .catch(() => toast.error('Failed to load services'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (service: any) => {
    setSaving(service.id);
    try {
      const updated = await adminApi.updateService(service.id, service);
      setServices(ss => ss.map(s => s.id === service.id ? updated.data : s));
      setEditing(null);
      toast.success('Service updated!');
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(null);
    }
  };

  const inputCls = "w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary-400 focus:ring-2 focus:ring-primary-500/20 transition-all";

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Services Management</h1>
          <p className="text-slate-500 text-sm">Edit the services shown on your homepage</p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-48 bg-white rounded-2xl shimmer" />)}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {services.map((service, i) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
              >
                <div className="p-5 border-b border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                      <Wrench size={14} className="text-white" />
                    </div>
                    <span className="font-semibold text-slate-900 text-sm">{service.title_en}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditing(editing?.id === service.id ? null : { ...service })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        editing?.id === service.id
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                      }`}
                    >
                      {editing?.id === service.id ? 'Cancel' : 'Edit'}
                    </button>
                  </div>
                </div>

                {editing?.id === service.id ? (
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1 block">Title (EN)</label>
                        <input
                          value={editing.title_en}
                          onChange={e => setEditing({ ...editing, title_en: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1 block">Title (JA)</label>
                        <input
                          value={editing.title_ja}
                          onChange={e => setEditing({ ...editing, title_ja: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600 mb-1 block">Description (EN)</label>
                      <textarea
                        value={editing.description_en}
                        onChange={e => setEditing({ ...editing, description_en: e.target.value })}
                        rows={2}
                        className={inputCls + ' resize-none'}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600 mb-1 block">Description (JA)</label>
                      <textarea
                        value={editing.description_ja}
                        onChange={e => setEditing({ ...editing, description_ja: e.target.value })}
                        rows={2}
                        className={inputCls + ' resize-none'}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1 block">Icon (lucide name)</label>
                        <input
                          value={editing.icon}
                          onChange={e => setEditing({ ...editing, icon: e.target.value })}
                          className={inputCls}
                          placeholder="Code2"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1 block">Order</label>
                        <input
                          type="number"
                          value={editing.order_index}
                          onChange={e => setEditing({ ...editing, order_index: parseInt(e.target.value) })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={editing.is_active}
                          onChange={e => setEditing({ ...editing, is_active: e.target.checked })}
                          className="rounded border-slate-300 text-primary-500"
                        />
                        Active
                      </label>
                      <button
                        onClick={() => handleSave(editing)}
                        disabled={saving === service.id}
                        className="btn-primary rounded-lg py-2 px-4 text-sm flex items-center gap-2"
                      >
                        {saving === service.id ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : <Save size={14} />}
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-5">
                    <p className="text-sm text-slate-500 mb-2">{service.description_en}</p>
                    <p className="text-xs text-slate-400">{service.description_ja}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminServicesPage;
