import React from 'react';
import { Phone, Star, Clock } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { CallLink, ChannelIcon, CHANNEL_TEXT, MESSAGE_BUTTON_CLASS, MessageLink } from './ContactLink';

const copy = CONTENT.finalCta;

export const FinalCTA: React.FC = () => (
  <section className="relative pt-24 pb-32 overflow-hidden bg-gradient-to-b from-navy-deep via-navy to-navy-ink">
    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-cyan-500/15 rounded-full blur-[140px] pointer-events-none" aria-hidden="true" />

    <div className="max-w-5xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-8">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-xs sm:text-sm text-cyan-200">
        <span>{t(copy.badge)}</span>
      </div>

      <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-6xl text-white tracking-tight max-w-3xl mx-auto leading-tight">
        {copy.heading}{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-aqua to-sky-300">{copy.highlight}</span>
      </h2>

      <p className="text-slate-300 text-lg sm:text-xl max-w-2xl mx-auto font-normal">{t(copy.text)}</p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <CallLink className="shine-sweep w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-sun text-slate-950 font-heading font-black text-lg shadow-xl shadow-amber-500/30 hover:scale-[1.02] active:scale-95 transition-all">
          <Phone className="w-5 h-5 fill-slate-950" aria-hidden="true" />
          <span>{t(copy.callButton)}</span>
        </CallLink>

        <MessageLink
          text={t(copy.message)}
          className={`shine-sweep w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-heading font-black text-lg shadow-xl shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all ${MESSAGE_BUTTON_CLASS}`}
        >
          <ChannelIcon className="w-5 h-5" />
          <span>{CHANNEL_TEXT.buttonLong}</span>
        </MessageLink>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 pt-6 text-xs sm:text-sm text-slate-300">
        <div className="flex items-center gap-1.5">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" aria-hidden="true" />
          <span className="font-bold text-white">{BUSINESS_CONFIG.ratingText}★</span>
          <span>{t(CONTENT.hero.reviewsLabel)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>{BUSINESS_CONFIG.hoursText}</span>
        </div>
      </div>
    </div>

    <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none z-0 pointer-events-none opacity-40" aria-hidden="true">
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="relative block w-full h-16 sm:h-24 text-navy-deep" fill="currentColor" focusable="false">
        <path d="M0,0 C150,90 350,-40 500,50 C650,140 900,-20 1200,40 L1200,120 L0,120 Z" className="text-cyan-900/30" />
        <path d="M0,20 C200,100 450,10 700,70 C950,130 1100,40 1200,60 L1200,120 L0,120 Z" className="text-navy-ink" />
      </svg>
    </div>
  </section>
);
