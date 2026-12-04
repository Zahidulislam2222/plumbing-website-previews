import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, HelpCircle, Phone } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { CallLink, ChannelIcon, CHANNEL_TEXT, MESSAGE_BUTTON_CLASS, MessageLink } from './ContactLink';

const copy = CONTENT.faq;

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 relative overflow-hidden bg-navy">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
            <HelpCircle className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>{copy.badge}</span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">{copy.heading}</h2>
          <p className="text-slate-300 text-base sm:text-lg">{copy.intro}</p>
        </div>

        <div className="space-y-4">
          {BUSINESS_CONFIG.faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;
            return (
              <div key={faq.question} className="glass-card rounded-2xl border border-cyan-500/20 overflow-hidden transition-colors">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full p-6 text-left flex items-center justify-between gap-4"
                  >
                    <span className="font-heading font-black text-lg text-white">{faq.question}</span>
                    <span
                      className={`w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-cyan-400 flex-shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 bg-cyan-950 border-cyan-400' : ''
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.section
                      id={panelId}
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <p className="px-6 pb-6 text-slate-300 text-sm sm:text-base leading-relaxed border-t border-slate-800/80 pt-4">{faq.answer}</p>
                    </motion.section>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-12 p-6 glass-card rounded-2xl border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h3 className="font-heading font-bold text-white text-base">{copy.helpHeading}</h3>
            <p className="text-xs sm:text-sm text-slate-300">{t(copy.helpText)}</p>
          </div>
          <div className="flex items-center gap-3">
            <CallLink className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors">
              <Phone className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>{CONTENT.nav.callNow}</span>
            </CallLink>
            <MessageLink
              text={t(copy.helpMessage)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${MESSAGE_BUTTON_CLASS}`}
            >
              <ChannelIcon className="w-3.5 h-3.5" />
              <span>{CHANNEL_TEXT.buttonLong}</span>
            </MessageLink>
          </div>
        </div>
      </div>
    </section>
  );
};
