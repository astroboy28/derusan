import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useTranslation } from 'react-i18next';
import { Target, Zap, Globe, Award } from 'lucide-react';

const stats = [
  { number: '150+', key: 'about.stat1', icon: Award },
  { number: '50+', key: 'about.stat2', icon: Globe },
  { number: '20+', key: 'about.stat3', icon: Zap },
  { number: '5+', key: 'about.stat4', icon: Target },
];

const AboutSection: React.FC = () => {
  const { t } = useTranslation();
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section id="about" ref={ref} className="py-24 bg-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-50 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent-50 rounded-full translate-y-1/3 -translate-x-1/4 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Visual */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative">
              {/* Main card */}
              <div className="glass-card rounded-3xl p-8 relative z-10">
                <div className="grid grid-cols-2 gap-4">
                  {stats.map((stat, i) => (
                    <motion.div
                      key={stat.key}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={inView ? { opacity: 1, scale: 1 } : {}}
                      transition={{ duration: 0.5, delay: i * 0.1 + 0.3 }}
                      className="glass-card rounded-2xl p-5 text-center"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center mx-auto mb-3">
                        <stat.icon size={18} className="text-primary-600" />
                      </div>
                      <div className="text-3xl font-bold gradient-text font-display mb-1">{stat.number}</div>
                      <div className="text-xs text-slate-500 font-medium">{t(stat.key)}</div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Floating badge */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="absolute -top-4 -right-4 glass-card rounded-2xl p-4 shadow-lg z-20"
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-sm font-semibold text-slate-700">Available for Projects</span>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="badge mb-6 inline-flex">{t('about.badge')}</span>

            <h2 className="font-display text-4xl lg:text-5xl font-bold text-slate-900 mb-6 leading-tight">
              {t('about.title')}
            </h2>

            <p className="text-slate-500 text-lg leading-relaxed mb-8">
              {t('about.subtitle')}
            </p>

            <div className="glass-card rounded-2xl p-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shrink-0">
                  <Target size={18} className="text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">{t('about.mission')}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{t('about.missionText')}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {['React & Next.js', 'Node.js', 'PostgreSQL', 'AWS & GCP', 'AI/ML', 'Three.js'].map(tech => (
                <span key={tech} className="px-4 py-2 rounded-full bg-slate-50 border border-slate-100 text-sm font-medium text-slate-600 hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700 transition-all">
                  {tech}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
