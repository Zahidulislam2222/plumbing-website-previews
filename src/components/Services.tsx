import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Wrench } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t, type IconType } from '../config/page.ts';
import { CallLink, ChannelIcon, MessageLink } from './ContactLink';

const copy = CONTENT.services;

// Custom Animated Line Icons with SVG Path Drawing
const AnimatedServiceIcon: React.FC<{ type: IconType }> = ({ type }) => {
  const pathVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: 1.2, ease: 'easeInOut' as const },
        opacity: { duration: 0.3 },
      },
    },
  };

  switch (type) {
    case 'leak':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-aqua" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Main pipe with leak break */}
          <motion.path variants={pathVariants} d="M 8 20 L 26 20 M 38 20 L 56 20" />
          <motion.path variants={pathVariants} d="M 8 32 L 24 32 M 40 32 L 56 32" />
          {/* Pipe collars */}
          <motion.rect variants={pathVariants} x="6" y="16" width="6" height="20" rx="2" />
          <motion.rect variants={pathVariants} x="52" y="16" width="6" height="20" rx="2" />
          {/* Burst water spray & droplet */}
          <motion.path variants={pathVariants} d="M 32 18 C 30 12, 24 10, 22 8" />
          <motion.path variants={pathVariants} d="M 32 18 C 34 10, 40 8, 44 8" />
          <motion.path variants={pathVariants} d="M 32 26 C 32 26, 26 38, 26 42 A 6 6 0 0 0 38 42 C 38 38, 32 26, 32 26 Z" />
        </svg>
      );

    case 'drain':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-aqua" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Sink basin rim */}
          <motion.path variants={pathVariants} d="M 10 16 L 54 16 C 54 30, 44 38, 38 40 L 38 52" />
          <motion.path variants={pathVariants} d="M 10 16 C 10 30, 20 38, 26 40 L 26 52" />
          {/* Drain spiral clearing auger */}
          <motion.path variants={pathVariants} d="M 32 24 C 28 24, 28 28, 32 28 C 36 28, 36 32, 32 32 C 28 32, 28 36, 32 36 L 32 48" />
          {/* Water level rings */}
          <motion.line variants={pathVariants} x1="18" y1="22" x2="46" y2="22" strokeDasharray="3 3" />
        </svg>
      );

    case 'tank':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-aqua" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Cylindrical Storage Tank */}
          <motion.rect variants={pathVariants} x="14" y="12" width="36" height="36" rx="6" />
          <motion.path variants={pathVariants} d="M 14 20 L 50 20" />
          <motion.path variants={pathVariants} d="M 14 36 L 50 36" />
          {/* Top lid */}
          <motion.path variants={pathVariants} d="M 24 12 L 24 8 L 40 8 L 40 12" />
          {/* High pressure pump output pipe */}
          <motion.path variants={pathVariants} d="M 44 48 L 44 56 L 54 56" />
          <motion.circle variants={pathVariants} cx="44" cy="52" r="3" />
        </svg>
      );

    case 'bathroom':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-aqua" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Shower arm & head */}
          <motion.path variants={pathVariants} d="M 12 40 L 12 18 C 12 12, 18 10, 24 10 L 38 10 L 44 18" />
          <motion.path variants={pathVariants} d="M 38 22 L 50 14" />
          {/* Shower spray droplets */}
          <motion.line variants={pathVariants} x1="42" y1="26" x2="40" y2="34" strokeDasharray="2 4" />
          <motion.line variants={pathVariants} x1="46" y1="24" x2="46" y2="36" strokeDasharray="2 4" />
          <motion.line variants={pathVariants} x1="50" y1="22" x2="52" y2="34" strokeDasharray="2 4" />
          {/* Mixer handle */}
          <motion.circle variants={pathVariants} cx="28" cy="48" r="6" />
          <motion.line variants={pathVariants} x1="28" y1="42" x2="28" y2="38" />
        </svg>
      );

    case 'heater':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-aqua" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Tank silhouette */}
          <motion.rect variants={pathVariants} x="16" y="10" width="32" height="44" rx="10" />
          {/* Heating flame / wave coil symbol */}
          <motion.path variants={pathVariants} d="M 32 24 C 28 28, 30 34, 32 38 C 34 34, 36 28, 32 24 Z" />
          <motion.path variants={pathVariants} d="M 28 36 C 26 34, 26 32, 28 30" />
          <motion.path variants={pathVariants} d="M 36 36 C 38 34, 38 32, 36 30" />
          {/* Pressure relief valve */}
          <motion.path variants={pathVariants} d="M 48 20 L 54 20 L 54 28" />
        </svg>
      );

    case 'pipe':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12 text-aqua" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {/* Dual pipe elbow network */}
          <motion.path variants={pathVariants} d="M 12 14 L 36 14 C 44 14, 48 18, 48 26 L 48 52" />
          <motion.path variants={pathVariants} d="M 20 22 L 28 22 C 34 22, 38 26, 38 32 L 38 52" />
          {/* Brass Coupling Rings */}
          <motion.rect variants={pathVariants} x="8" y="10" width="6" height="16" rx="2" />
          <motion.rect variants={pathVariants} x="42" y="48" width="12" height="6" rx="2" />
          {/* Directional Flow Arrow */}
          <motion.path variants={pathVariants} d="M 24 11 L 30 14 L 24 17" />
        </svg>
      );

    default:
      return null;
  }
};

export const Services: React.FC = () => (
  <section id="services" className="py-24 relative overflow-hidden bg-navy-deep">
    <div className="absolute top-1/2 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />
    <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" aria-hidden="true" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
          <Wrench className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
          <span>{t(copy.badge)}</span>
        </div>

        <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">{copy.heading}</h2>

        <p className="text-slate-300 text-base sm:text-lg">{t(copy.intro)}</p>
      </div>

      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {BUSINESS_CONFIG.serviceItems.map((service, index) => (
          <motion.li
            key={service.id}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group relative glass-card rounded-2xl p-7 flex flex-col justify-between glass-card-hover border border-cyan-500/15"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-slate-900/90 border border-cyan-500/30 flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform duration-300">
                <AnimatedServiceIcon type={service.iconType} />
              </div>

              <h3 className="font-heading font-black text-2xl text-white mb-3 group-hover:text-cyan-300 transition-colors">{service.title}</h3>

              <p className="text-slate-300 text-sm leading-relaxed mb-6">{service.description}</p>
            </div>

            <div className="pt-4 border-t border-slate-700/50 mt-auto flex items-center justify-between">
              <MessageLink
                text={t(copy.message, { service: service.title })}
                className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-cyan-300 transition-colors rounded-md p-1"
              >
                <ChannelIcon className="w-4 h-4 text-whatsapp" />
                <span>{copy.cta}<span className="sr-only">: {service.title}</span></span>
              </MessageLink>

              <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-aqua group-hover:text-slate-950 transition-colors" aria-hidden="true">
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </motion.li>
        ))}
      </ul>

      <p className="mt-12 text-center text-sm text-slate-300">
        {copy.otherPrefix}{' '}
        <CallLink className="text-aqua hover:underline font-semibold">{t(copy.otherLink)} →</CallLink>
      </p>
    </div>
  </section>
);
