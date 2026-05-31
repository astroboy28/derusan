import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useTranslation } from 'react-i18next';
import { Code2, Cloud, Brain, Shield, Smartphone, TrendingUp, ArrowRight } from 'lucide-react';
import { contactApi } from '../../utils/api';

const iconMap: Record<string, React.ElementType> = {
  Code2, Cloud, Brain, Shield, Smartphone, TrendingUp
};

const defaultServices = [
  { icon: 'Code2', title_en: 'Web Development', title_ja: 'ウェブ開発', description_en: 'Modern, responsive web applications built with cutting-edge technologies.', description_ja: '最先端技術で構築された、モダンでレスポンシブなウェブアプリケーション。' },
  { icon: 'Cloud', title_en: 'Cloud Solutions', title_ja: 'クラウドソリューション', description_en: 'Scalable cloud infrastructure and migration services for growing businesses.', description_ja: '成長するビジネスのためのスケーラブルなクラウドインフラ。' },
  { icon: 'Brain', title_en: 'AI & Machine Learning', title_ja: 'AIと機械学習', description_en: 'Intelligent automation and data-driven insights to transform your operations.', description_ja: 'インテリジェントな自動化とデータ駆動の洞察でオペレーションを変革。' },
  { icon: 'Shield', title_en: 'Cybersecurity', title_ja: 'サイバーセキュリティ', description_en: 'Protect your digital assets with enterprise-grade security solutions.', description_ja: 'エンタープライズグレードのセキュリティソリューション。' },
  { icon: 'Smartphone', title_en: 'Mobile Development', title_ja: 'モバイル開発', description_en: 'Native and cross-platform mobile apps for iOS and Android.', description_ja: 'iOSとAndroid向けのモバイルアプリ。' },
  { icon: 'TrendingUp', title_en: 'Digital Strategy', title_ja: 'デジタル戦略', description_en: 'Strategic consulting to accelerate your digital transformation journey.', description_ja: 'デジタルトランスフォーメーションを加速する戦略的コンサルティング。' },
];

const ServicesSection: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.05 });
  const [services, setServices] = useState<any[]>(defaultServices);
  const lang = i18n.language;

  useEffect(() => {
    // Try to fetch from API, fallback to defaults
    contactApi.getStats().catch(() => {});
  }, []);

  return (
    <section id="services" ref={ref} className="py-24 relative overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #f0f9ff 50%, #f8fafc 100%)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary-100/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-accent-100/30 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="badge mb-6 inline-flex">{t('services.badge')}</span>
          <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
            {t('services.title')}
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            {t('services.subtitle')}
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, i) => {
            const Icon = iconMap[service.icon] || Code2;
            const title = lang === 'ja' ? service.title_ja : service.title_en;
            const desc = lang === 'ja' ? service.description_ja : service.description_en;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <div className="glass-card rounded-2xl p-7 h-full group cursor-pointer relative overflow-hidden">
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 to-accent-50/0 group-hover:from-primary-50/50 group-hover:to-accent-50/30 transition-all duration-500 rounded-2xl" />

                  <div className="relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                      <Icon size={22} className="text-white" />
                    </div>

                    <h3 className="font-semibold text-lg text-slate-900 mb-3 group-hover:text-primary-700 transition-colors">
                      {title}
                    </h3>

                    <p className="text-slate-500 text-sm leading-relaxed mb-5">
                      {desc}
                    </p>

                    <a href="/#contact" className="flex items-center gap-1.5 text-primary-600 text-sm font-medium hover:gap-2.5 transition-all duration-200">
                      Learn more <ArrowRight size={14} />
                    </a>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
