import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Mail, MapPin, Clock } from 'lucide-react';

const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">D</span>
              </div>
              <span className="font-display font-bold text-xl">
                deru<span className="gradient-text">san</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              {t('footer.description')}
            </p>
            <div className="flex gap-3">
              <a href="https://github.com/astroboy28" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-primary-600 flex items-center justify-center transition-all duration-200 text-xs font-bold text-slate-300">
                GH
              </a>
              <a href="https://www.linkedin.com/in/edilberto-icalla-0a995377/" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-primary-600 flex items-center justify-center transition-all duration-200 text-xs font-bold text-slate-300">
                in
              </a>
              <a href="mailto:hello@derusan.com"
                className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-primary-600 flex items-center justify-center transition-all duration-200">
                <Mail size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2">
              {[
                { label: t('nav.home'), href: '/' },
                { label: t('nav.about'), href: '/#about' },
                { label: t('nav.services'), href: '/#services' },
                { label: t('nav.blog'), href: '/blog' },
                { label: t('nav.contact'), href: '/#contact' },
              ].map(link => (
                <li key={link.href}>
                  <a href={link.href} className="text-slate-400 hover:text-primary-400 text-sm transition-colors duration-200 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-primary-500 opacity-0 group-hover:opacity-100" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{t('footer.services')}</h4>
            <ul className="space-y-2">
              {['Web Development', 'Cloud Solutions', 'AI & Machine Learning', 'Cybersecurity', 'Mobile Development', 'Digital Strategy'].map(s => (
                <li key={s}>
                  <a href="/#services" className="text-slate-400 hover:text-primary-400 text-sm transition-colors duration-200">
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-slate-400">
                <Mail size={15} className="text-primary-400 mt-0.5 shrink-0" />
                <span>hello@derusan.com</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-400">
                <MapPin size={15} className="text-primary-400 mt-0.5 shrink-0" />
                <span>Digital-First, Global Reach</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-400">
                <Clock size={15} className="text-primary-400 mt-0.5 shrink-0" />
                <span>Mon - Fri, 9AM - 6PM JST</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} derusan.com. {t('footer.rights')}
          </p>
          <div className="flex gap-4">
            <a href="/privacy" className="text-slate-500 hover:text-primary-400 text-sm transition-colors">{t('footer.privacy')}</a>
            <a href="/terms" className="text-slate-500 hover:text-primary-400 text-sm transition-colors">{t('footer.terms')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
