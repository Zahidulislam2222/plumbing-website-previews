import React from 'react';
import { Phone, Droplet, AlertTriangle } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { CallLink } from './ContactLink';

const copy = CONTENT.emergency;

export const EmergencyStrip: React.FC = () => (
  <section
    aria-label={copy.badge}
    className="relative z-20 bg-gradient-to-r from-ember-deep via-sun to-ember text-slate-950 py-4 px-4 sm:px-6 shadow-xl border-y border-amber-300/30"
  >
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 text-center md:text-left">
        <div className="relative flex-shrink-0 w-11 h-11 rounded-full bg-slate-950/15 flex items-center justify-center animate-water-drop" aria-hidden="true">
          <Droplet className="w-6 h-6 text-slate-950 fill-current" />
        </div>

        <div>
          <span className="bg-slate-950 text-amber-300 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" aria-hidden="true" />
            {copy.badge}
          </span>
          <p className="font-heading font-black text-lg sm:text-xl text-slate-950 tracking-tight leading-snug">
            {t(BUSINESS_CONFIG.is24h ? copy.textOpen24 : copy.textDefault)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto justify-center">
        <CallLink
          className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-slate-950 text-amber-300 hover:text-white font-heading font-black text-base shadow-lg shadow-black/20 hover:bg-slate-900 transition-all transform active:scale-95"
        >
          <Phone className="w-4 h-4 fill-current group-hover:rotate-12 transition-transform" aria-hidden="true" />
          <span>{copy.button}</span>
        </CallLink>
      </div>
    </div>
  </section>
);
