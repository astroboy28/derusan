import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Calendar, Eye, User, ArrowLeft, Tag } from 'lucide-react';
import DOMPurify from 'dompurify';
import { blogApi } from '../../utils/api';

const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const lang = i18n.language;

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    blogApi.getPost(slug)
      .then(r => setPost(r.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center gap-4">
        <div className="text-6xl">🔍</div>
        <h2 className="text-2xl font-bold text-slate-900">Post not found</h2>
        <Link to="/blog" className="btn-primary rounded-xl flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Blog
        </Link>
      </div>
    );
  }

  const title = lang === 'ja' ? post.title_ja : post.title_en;
  const content = lang === 'ja' ? post.content_ja : post.content_en;

  return (
    <div className="min-h-screen pt-20">
      {/* Cover */}
      {post.cover_image ? (
        <div className="w-full h-72 md:h-96 relative overflow-hidden">
          <img src={post.cover_image} alt={title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
        </div>
      ) : (
        <div className="w-full h-48 bg-gradient-to-br from-primary-100 via-white to-accent-100" />
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/blog" className="inline-flex items-center gap-2 text-primary-600 text-sm font-medium mb-8 hover:gap-3 transition-all">
            <ArrowLeft size={16} /> Back to Blog
          </Link>

          {post.category_name_en && (
            <span className="badge mb-4 inline-flex">
              {lang === 'ja' ? post.category_name_ja : post.category_name_en}
            </span>
          )}

          <h1 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-6 leading-tight">
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 mb-8 pb-8 border-b border-slate-100 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <User size={14} className="text-primary-500" />
              {post.author_name || 'Derusan'}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar size={14} className="text-primary-500" />
              {post.published_at ? new Date(post.published_at).toLocaleDateString() : ''}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye size={14} className="text-primary-500" />
              {post.views} views
            </span>
          </div>

          <div
            className="rich-content prose max-w-none text-slate-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
          />

          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 pt-8 border-t border-slate-100">
              <div className="flex items-center gap-2 flex-wrap">
                <Tag size={14} className="text-slate-400" />
                {post.tags.map((tag: string) => (
                  <span key={tag} className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default BlogPostPage;
