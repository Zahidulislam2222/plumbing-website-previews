import React from 'react';
import { motion } from 'motion/react';
import { Phone, CheckCircle2 } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { CallLink, ChannelIcon, CHANNEL_TEXT, MESSAGE_BUTTON_CLASS, MessageLink } from './ContactLink';
import { HeroVisual } from './HeroVisual';
import { RatingStars } from './RatingStars';

const copy = CONTENT.hero;

export const Hero: React.FC = () => {
  return (
    <section className="relative min-h-[92vh] pt-44 pb-16 flex items-center overflow-hidden water-ripple-bg">
      {/* Decorative ambient gradients */}
      <div className="absolute top-1/4 left-[-10%] w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[130px] pointer-events-none -z-10" aria-hidden="true" />
      <div className="absolute bottom-10 right-[-10%] w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-[150px] pointer-events-none -z-10" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
            {/* Rating badge: figures from the Google Maps listing */}
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-cyan-500/30 text-xs sm:text-sm text-slate-200 shadow-md backdrop-blur-md"
            >
              <RatingStars rating={BUSINESS_CONFIG.rating} starClassName="w-3.5 h-3.5" emptyClassName="text-amber-400" />
              <span className="font-bold text-white">{BUSINESS_CONFIG.ratingText}★</span>
              <span className="text-slate-300">{t(copy.reviewsLabel)}</span>
              <span className="hidden sm:inline-block text-cyan-300">• {BUSINESS_CONFIG.region}</span>
            </motion.div>

            <h1 className="font-heading font-black text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] leading-[1.08] text-white tracking-tight">
              {copy.headlineWords.map((word, index) => {
                const isHighlight = copy.highlightWords.includes(word);
                return (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: index * 0.08, ease: [0.2, 0.65, 0.3, 0.9] }}
                    className={`inline-block mr-2.5 sm:mr-3.5 ${
                      isHighlight ? 'text-transparent bg-clip-text bg-gradient-to-r from-aqua via-cyan-200 to-aqua-soft' : 'text-white'
                    }`}
                  >
                    {word}
                  </motion.span>
                );
              })}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.7 }}
              className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed"
            >
              {t(copy.sub)}
              {BUSINESS_CONFIG.is24h ? copy.subOpen24 : ''}
              {copy.subAction}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.85 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
            >
              <CallLink className="shine-sweep w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-sun text-slate-950 font-heading font-black text-lg shadow-xl shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] active:scale-95 transition-all">
                <span className="w-8 h-8 rounded-full bg-slate-950/15 flex items-center justify-center" aria-hidden="true">
                  <Phone className="w-4 h-4 fill-slate-950" />
                </span>
                <span>{t(copy.callButton)}</span>
              </CallLink>

              <MessageLink
                className={`shine-sweep w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-heading font-black text-lg shadow-xl shadow-emerald-500/25 hover:scale-[1.02] active:scale-95 transition-all ${MESSAGE_BUTTON_CLASS}`}
              >
                <span className="w-8 h-8 rounded-full bg-white/25 flex items-center justify-center">
                  <ChannelIcon className="w-5 h-5" />
                </span>
                <span>{CHANNEL_TEXT.buttonLong}</span>
              </MessageLink>
            </motion.div>

            {/* Fact chips: rating, hours and region from the listing */}
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.0 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-3"
            >
              {copy.chips.map((chip) => (
                <li
                  key={chip}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/60 border border-cyan-500/20 text-xs sm:text-sm text-cyan-100/90 shadow-sm backdrop-blur-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-aqua flex-shrink-0" aria-hidden="true" />
                  <span className="font-medium">{t(chip)}</span>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Right Column: illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="lg:col-span-5 flex items-center justify-center relative"
          >
            <div className="w-full max-w-lg lg:max-w-none glass-card rounded-3xl p-2 sm:p-4 border border-cyan-500/25 relative overflow-hidden">
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/70 border border-cyan-500/30 text-[11px] font-medium text-cyan-300">
                <span className="w-2 h-2 rounded-full bg-cyan-400" aria-hidden="true" />
                {copy.visualLabel}
              </div>

              <HeroVisual />

              <div className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800 text-xs flex items-center justify-between gap-3 text-slate-300 mt-2">
                <span className="text-aqua font-bold text-sm">{t(copy.visualCardTitle)}</span>
                <span className="text-emerald-300 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30 text-right">
                  {t(copy.visualCardBadge)}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
