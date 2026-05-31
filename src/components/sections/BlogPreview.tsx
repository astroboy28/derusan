import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Eye, User } from 'lucide-react';
import { blogApi } from '../../utils/api';

const BlogPreview: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const lang = i18n.language;

  useEffect(() => {
    blogApi.getPosts({ limit: 3, status: 'published' })
      .then(res => setPosts(res.data.posts))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && posts.length === 0) return null;

  return (
    <section id="blog" ref={ref} className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <span className="badge mb-6 inline-flex">{t('blog.badge')}</span>
          <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
            {t('blog.title')}
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">{t('blog.subtitle')}</p>
        </motion.div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="rounded-2xl overflow-hidden">
                <div className="h-48 shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 shimmer rounded w-1/3" />
                  <div className="h-6 shimmer rounded" />
                  <div className="h-4 shimmer rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.1 }}
              >
                <Link to={`/blog/${post.slug}`} className="block group">
                  <div className="glass-card rounded-2xl overflow-hidden h-full">
                    {post.cover_image ? (
                      <img
                        src={post.cover_image}
                        alt={lang === 'ja' ? post.title_ja : post.title_en}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
                        <span className="text-4xl font-display font-bold text-primary-300">
                          {(lang === 'ja' ? post.title_ja : post.title_en)[0]}
                        </span>
                      </div>
                    )}

                    <div className="p-6">
                      {post.category_name_en && (
                        <span className="badge text-xs mb-3 inline-flex">
                          {lang === 'ja' ? post.category_name_ja : post.category_name_en}
                        </span>
                      )}

                      <h3 className="font-semibold text-slate-900 text-lg mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
                        {lang === 'ja' ? post.title_ja : post.title_en}
                      </h3>

                      {(post.excerpt_en || post.excerpt_ja) && (
                        <p className="text-slate-500 text-sm mb-4 line-clamp-2">
                          {lang === 'ja' ? post.excerpt_ja : post.excerpt_en}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <User size={11} />
                            {post.author_name || 'Derusan'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye size={11} />
                            {post.views || 0}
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

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.4 }}
          className="text-center mt-12"
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 btn-primary rounded-xl"
          >
            {t('blog.viewAll')} <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default BlogPreview;
