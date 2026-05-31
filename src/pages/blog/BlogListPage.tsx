import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Search, Calendar, Eye, User, ArrowRight } from 'lucide-react';
import { blogApi } from '../../utils/api';

const BlogListPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [posts, setPosts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const lang = i18n.language;
  const LIMIT = 9;

  useEffect(() => {
    blogApi.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    blogApi.getPosts({ page, limit: LIMIT, category: selectedCategory || undefined, status: 'published' })
      .then(r => { setPosts(r.data.posts); setTotal(r.data.total); })
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [page, selectedCategory]);

  const filtered = search
    ? posts.filter(p =>
        (lang === 'ja' ? p.title_ja : p.title_en).toLowerCase().includes(search.toLowerCase()))
    : posts;

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <div className="hero-mesh py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <span className="badge mb-6 inline-flex">{t('blog.badge')}</span>
          <h1 className="font-display text-5xl font-bold text-slate-900 mb-4">{t('blog.title')}</h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">{t('blog.subtitle')}</p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search posts..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => { setSelectedCategory(''); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                !selectedCategory ? 'bg-primary-500 text-white' : 'glass-card text-slate-600 hover:text-primary-600'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setSelectedCategory(cat.slug); setPage(1); }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedCategory === cat.slug ? 'bg-primary-500 text-white' : 'glass-card text-slate-600 hover:text-primary-600'
                }`}
              >
                {lang === 'ja' ? cat.name_ja : cat.name_en}
              </button>
            ))}
          </div>
        </div>

        {/* Posts grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-slate-100">
                <div className="h-48 shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 shimmer rounded w-1/3" />
                  <div className="h-6 shimmer rounded" />
                  <div className="h-4 shimmer rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <div className="text-6xl mb-4">📝</div>
            <p>{t('blog.noPosts')}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/blog/${post.slug}`} className="block group h-full">
                  <div className="glass-card rounded-2xl overflow-hidden h-full flex flex-col">
                    {post.cover_image ? (
                      <img
                        src={post.cover_image}
                        alt={lang === 'ja' ? post.title_ja : post.title_en}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
                        <span className="text-5xl font-display font-bold text-primary-200">
                          {(lang === 'ja' ? post.title_ja : post.title_en)[0]}
                        </span>
                      </div>
                    )}

                    <div className="p-6 flex flex-col flex-1">
                      {post.category_name_en && (
                        <span className="badge text-xs mb-3 inline-flex w-fit">
                          {lang === 'ja' ? post.category_name_ja : post.category_name_en}
                        </span>
                      )}

                      <h2 className="font-semibold text-slate-900 text-lg mb-2 group-hover:text-primary-600 transition-colors line-clamp-2 flex-1">
                        {lang === 'ja' ? post.title_ja : post.title_en}
                      </h2>

                      {(post.excerpt_en || post.excerpt_ja) && (
                        <p className="text-slate-500 text-sm mb-4 line-clamp-3">
                          {lang === 'ja' ? post.excerpt_ja : post.excerpt_en}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-xs text-slate-400 mt-auto">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <User size={11} />
                            {post.author_name || 'Derusan'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye size={11} />
                            {post.views}
                          </span>
                        </div>
                        <span className="flex items-center gap-1">
                          <Calendar size={11} />
                          {post.published_at ? new Date(post.published_at).toLocaleDateString() : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                  p === page ? 'bg-primary-500 text-white' : 'glass-card text-slate-600 hover:text-primary-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogListPage;
