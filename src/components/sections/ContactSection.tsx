import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useTranslation } from 'react-i18next';
import { Mail, MapPin, Clock, Send, Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import { contactApi } from '../../utils/api';

const ContactSection: React.FC = () => {
  const { t } = useTranslation();
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [newsletter, setNewsletter] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await contactApi.submit(form);
      toast.success(t('contact.success'));
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch {
      toast.error(t('contact.error'));
    } finally {
      setSending(false);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletter) return;
    setSubscribing(true);
    try {
      await contactApi.subscribe({ email: newsletter });
      toast.success(t('contact.newsletter.success'));
      setNewsletter('');
    } catch {
      toast.error(t('contact.newsletter.error'));
    } finally {
      setSubscribing(false);
    }
  };

  const contactInfo = [
    { icon: Mail, label: t('contact.info.email'), value: 'hello@derusan.com' },
    { icon: MapPin, label: 'Location', value: t('contact.info.location') },
    { icon: Clock, label: 'Hours', value: t('contact.info.hours') },
  ];

  return (
    <section id="contact" ref={ref} className="py-24 relative overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #f0f9ff 100%)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary-100/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-accent-100/20 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <span className="badge mb-6 inline-flex">{t('contact.badge')}</span>
          <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
            {t('contact.title')}
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">{t('contact.subtitle')}</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.2 }}
          >
            <div className="glass-card rounded-3xl p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t('contact.name')}</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/80 text-slate-900 text-sm"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t('contact.email')}</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/80 text-slate-900 text-sm"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t('contact.subject')}</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/80 text-slate-900 text-sm"
                    placeholder="How can we help?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t('contact.message')}</label>
                  <textarea
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    required
                    rows={5}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/80 text-slate-900 text-sm resize-none"
                    placeholder="Tell us about your project..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="btn-primary w-full flex items-center justify-center gap-2 rounded-xl py-3.5"
                >
                  {sending ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={16} />
                      {sending ? t('contact.sending') : t('contact.send')}
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>

          {/* Contact Info + Newsletter */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Info cards */}
            {contactInfo.map((info) => (
              <div key={info.label} className="glass-card rounded-2xl p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shrink-0">
                  <info.icon size={18} className="text-white" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">{info.label}</div>
                  <div className="text-slate-800 font-medium mt-0.5">{info.value}</div>
                </div>
              </div>
            ))}

            {/* Newsletter */}
            <div className="glass-card rounded-3xl p-8 bg-gradient-to-br from-primary-50/80 to-accent-50/50">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <Bell size={16} className="text-white" />
                </div>
                <h3 className="font-semibold text-slate-900">{t('contact.newsletter.title')}</h3>
              </div>
              <p className="text-slate-500 text-sm mb-4">{t('contact.newsletter.subtitle')}</p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={newsletter}
                  onChange={e => setNewsletter(e.target.value)}
                  required
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white/80 text-slate-900 text-sm"
                  placeholder={t('contact.newsletter.placeholder')}
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="btn-primary px-5 py-2.5 rounded-xl text-sm"
                >
                  {subscribing ? '...' : t('contact.newsletter.subscribe')}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
