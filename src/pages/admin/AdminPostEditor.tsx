import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Globe, Eye, Star } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import { blogApi } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminPostEditor: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'en' | 'ja'>('en');

  const [form, setForm] = useState({
    title_en: '',
    title_ja: '',
    slug: '',
    content_en: '',
    content_ja: '',
    excerpt_en: '',
    excerpt_ja: '',
    cover_image: '',
    category_id: '',
    status: 'draft',
    tags: '',
    featured: false,
  });

  useEffect(() => {
    blogApi.getCategories().then(r => setCategories(r.data)).catch(() => {});
    if (isEditing) {
      setLoading(true);
      // Fetch post by id from admin endpoint
      blogApi.getAdminPosts({ limit: 200 })
        .then(r => {
          const post = r.data.posts.find((p: any) => p.id === id);
          if (post) {
            setForm({
              title_en: post.title_en || '',
              title_ja: post.title_ja || '',
              slug: post.slug || '',
              content_en: post.content_en || '',
              content_ja: post.content_ja || '',
              excerpt_en: post.excerpt_en || '',
              excerpt_ja: post.excerpt_ja || '',
              cover_image: post.cover_image || '',
              category_id: post.category_id || '',
              status: post.status || 'draft',
              tags: (post.tags || []).join(', '),
              featured: post.featured || false,
            });
          }
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEditing]);

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const handleTitleChange = (val: string) => {
    setForm(f => ({ ...f, title_en: val, slug: isEditing ? f.slug : generateSlug(val) }));
  };

  const handleSave = async (status: string) => {
    setSaving(true);
    const payload = {
      ...form,
      status,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };
    try {
      if (isEditing) {
        await blogApi.updatePost(id!, payload);
        toast.success('Post updated!');
      } else {
        await blogApi.createPost(payload);
        toast.success('Post created!');
        navigate('/admin/posts');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all";
  const labelCls = "block text-sm font-medium text-slate-700 mb-2";

  if (loading) return (
    <AdminLayout>
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{isEditing ? 'Edit Post' : t('admin.newPost')}</h1>
            <p className="text-slate-500 text-sm mt-1">{isEditing ? 'Update your blog post' : 'Create a new blog post'}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => handleSave('draft')}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 font-medium text-sm hover:border-slate-300 transition-all flex items-center gap-2"
            >
              <Save size={15} /> {t('admin.saveDraft')}
            </button>
            <button
              onClick={() => handleSave('published')}
              disabled={saving || !form.title_en || !form.slug}
              className="btn-primary rounded-xl text-sm px-5 py-2.5 flex items-center gap-2"
            >
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Globe size={15} />}
              {t('admin.publish')}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main editor */}
          <div className="lg:col-span-2 space-y-6">
            {/* Language tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="flex border-b border-slate-100">
                {(['en', 'ja'] as const).map(lang => (
                  <button
                    key={lang}
                    onClick={() => setActiveTab(lang)}
                    className={`flex-1 py-3 text-sm font-medium transition-all ${
                      activeTab === lang
                        ? 'bg-primary-50 text-primary-600 border-b-2 border-primary-500'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {lang === 'en' ? '🇺🇸 English' : '🇯🇵 日本語'}
                  </button>
                ))}
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className={labelCls}>
                    {activeTab === 'en' ? t('admin.titleEn') : t('admin.titleJa')}
                  </label>
                  <input
                    type="text"
                    value={activeTab === 'en' ? form.title_en : form.title_ja}
                    onChange={e => {
                      if (activeTab === 'en') handleTitleChange(e.target.value);
                      else setForm(f => ({ ...f, title_ja: e.target.value }));
                    }}
                    className={inputCls}
                    placeholder={activeTab === 'en' ? 'Post title in English...' : '日本語のタイトル...'}
                  />
                </div>

                <div>
                  <label className={labelCls}>{t('admin.excerpt')}</label>
                  <textarea
                    value={activeTab === 'en' ? form.excerpt_en : form.excerpt_ja}
                    onChange={e => setForm(f => activeTab === 'en' ? { ...f, excerpt_en: e.target.value } : { ...f, excerpt_ja: e.target.value })}
                    rows={2}
                    className={inputCls + ' resize-none'}
                    placeholder={activeTab === 'en' ? 'Brief excerpt...' : '概要...'}
                  />
                </div>

                <div>
                  <label className={labelCls}>
                    {activeTab === 'en' ? t('admin.contentEn') : t('admin.contentJa')}
                    <span className="text-slate-400 font-normal ml-1">(HTML supported)</span>
                  </label>
                  <textarea
                    value={activeTab === 'en' ? form.content_en : form.content_ja}
                    onChange={e => setForm(f => activeTab === 'en' ? { ...f, content_en: e.target.value } : { ...f, content_ja: e.target.value })}
                    rows={16}
                    className={inputCls + ' resize-y font-mono text-xs leading-relaxed'}
                    placeholder={activeTab === 'en'
                      ? '<h2>Introduction</h2>\n<p>Your content here...</p>'
                      : '<h2>はじめに</h2>\n<p>コンテンツをここに入力...</p>'}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar settings */}
          <div className="space-y-6">
            {/* Slug */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-semibold text-slate-900 mb-4 text-sm">URL Settings</h3>
              <div>
                <label className={labelCls}>Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                  className={inputCls}
                  placeholder="post-url-slug"
                />
                <p className="text-xs text-slate-400 mt-1">/blog/{form.slug || 'post-slug'}</p>
              </div>
            </div>

            {/* Category & Settings */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
              <h3 className="font-semibold text-slate-900 text-sm">Post Settings</h3>

              <div>
                <label className={labelCls}>{t('admin.category')}</label>
                <select
                  value={form.category_id}
                  onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                  className={inputCls}
                >
                  <option value="">No category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name_en}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>{t('admin.coverImage')}</label>
                <input
                  type="url"
                  value={form.cover_image}
                  onChange={e => setForm(f => ({ ...f, cover_image: e.target.value }))}
                  className={inputCls}
                  placeholder="https://..."
                />
                {form.cover_image && (
                  <img src={form.cover_image} alt="Cover preview" className="mt-2 rounded-xl w-full h-32 object-cover" />
                )}
              </div>

              <div>
                <label className={labelCls}>{t('admin.tags')}</label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                  className={inputCls}
                  placeholder="react, typescript, web"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                  <Star size={15} className="text-amber-400" />
                  <label className="text-sm font-medium text-slate-700">{t('admin.featured')}</label>
                </div>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, featured: !f.featured }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.featured ? 'bg-primary-500' : 'bg-slate-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.featured ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>

            {/* Preview */}
            {form.cover_image && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="font-semibold text-slate-900 text-sm mb-3 flex items-center gap-2">
                  <Eye size={15} /> Preview
                </h3>
                <div className="rounded-xl overflow-hidden border border-slate-100">
                  <img src={form.cover_image} alt="" className="w-full h-32 object-cover" />
                  <div className="p-3">
                    <div className="text-sm font-medium text-slate-900 line-clamp-2">{form.title_en || 'Post Title'}</div>
                    <div className="text-xs text-slate-400 mt-1 line-clamp-2">{form.excerpt_en || 'Post excerpt...'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminPostEditor;
