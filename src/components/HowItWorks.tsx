import React from 'react';
import { motion } from 'motion/react';
import { PhoneCall, ClipboardCheck, BadgeDollarSign, ShieldCheck, ArrowRight } from 'lucide-react';
import { CONTENT, t } from '../config/page.ts';
import { MessageLink } from './ContactLink';

const copy = CONTENT.howItWorks;
const STEP_ICONS = { phone: PhoneCall, price: BadgeDollarSign, check: ClipboardCheck } as const;

export const HowItWorks: React.FC = () => (
  <section id="how-it-works" className="py-24 relative overflow-hidden bg-navy">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
          <ShieldCheck className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          <span>{copy.badge}</span>
        </div>

        <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">{copy.heading}</h2>

        <p className="text-slate-300 text-base sm:text-lg">{t(copy.intro)}</p>
      </div>

      <div className="relative">
        {/* Decorative connecting pipe (desktop) */}
        <div className="hidden lg:block absolute top-1/2 left-[12%] right-[12%] -translate-y-12 h-4 -z-0" aria-hidden="true">
          <div className="w-full h-full bg-slate-800 rounded-full border-2 border-slate-700/80 shadow-inner relative overflow-hidden">
            <motion.div
              initial={{ width: '0%' }}
              whileInView={{ width: '100%' }}
              viewport={{ once: true }}
              transition={{ duration: 1.8, ease: 'easeInOut' }}
              className="h-full bg-gradient-to-r from-cyan-500 via-aqua to-sky-400 rounded-full shadow-[0_0_15px_var(--color-aqua)]"
            />
          </div>
          <div className="absolute top-1/2 left-1/3 -translate-y-1/2 -translate-x-1/2 w-6 h-7 bg-slate-700 rounded border border-cyan-400/50 shadow-md" />
          <div className="absolute top-1/2 left-2/3 -translate-y-1/2 -translate-x-1/2 w-6 h-7 bg-slate-700 rounded border border-cyan-400/50 shadow-md" />
        </div>

        <ol className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
          {copy.steps.map((step, index) => {
            const IconComp = STEP_ICONS[step.icon as keyof typeof STEP_ICONS];
            return (
              <motion.li
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="glass-card rounded-2xl p-8 relative flex flex-col justify-between border border-cyan-500/20 group hover:border-cyan-400/50 transition-all"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-heading font-black text-4xl text-cyan-300/70 group-hover:text-aqua transition-colors" aria-hidden="true">
                    {step.number}
                  </span>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/40 flex items-center justify-center text-aqua group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/10" aria-hidden="true">
                    <IconComp className="w-7 h-7" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs uppercase tracking-wider font-bold text-cyan-300">{step.subtitle}</div>
                  <h3 className="font-heading font-black text-2xl text-white">{step.title}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{t(step.description)}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-700/50">
                  <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    {step.highlight}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>

      <div className="mt-16 text-center">
        <MessageLink
          text={t(copy.ctaMessage)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white text-sm font-bold shadow-md transition-all group"
        >
          <span>{t(copy.cta)}</span>
          <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
        </MessageLink>
      </div>
    </div>
  </section>
);
