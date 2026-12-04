import React from 'react';
import { Phone, MapPin, Clock, Star, Wrench, ExternalLink } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { CallLink, ChannelIcon, CHANNEL_TEXT, MessageLink } from './ContactLink';

const copy = CONTENT.footer;

export const Footer: React.FC = () => (
  <footer className="bg-navy-ink text-slate-300 text-sm border-t border-slate-800/80 pt-16 pb-28 md:pb-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-ocean to-aqua p-0.5 shadow-md" aria-hidden="true">
              <div className="w-full h-full bg-navy rounded-[10px] flex items-center justify-center">
                <Wrench className="w-4 h-4 text-aqua" />
              </div>
            </div>
            <span className="font-heading font-black text-xl text-white tracking-tight">{BUSINESS_CONFIG.name}</span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed">{t(copy.description)}</p>
          <div className="flex items-center gap-2 text-xs text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400" aria-hidden="true" />
            <span className="font-bold text-white">{t(copy.ratingLabel)}</span>
            <span className="text-slate-300">{t(copy.reviewsLabel)}</span>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-heading font-bold text-white text-base">{copy.servicesHeading}</h2>
          <ul className="space-y-2 text-xs sm:text-sm">
            {BUSINESS_CONFIG.serviceItems.map((service) => (
              <li key={service.id}>
                <a href="#services" className="hover:text-cyan-300 transition-colors">
                  {service.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="font-heading font-bold text-white text-base">{copy.contactHeading}</h2>
          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <CallLink className="text-white hover:text-cyan-300 font-bold transition-colors">{BUSINESS_CONFIG.phoneDisplay}</CallLink>
            </div>
            <div className="flex items-start gap-2.5">
              <ChannelIcon className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <MessageLink className="text-slate-200 hover:text-emerald-400 transition-colors">{CHANNEL_TEXT.buttonLong}</MessageLink>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="text-white font-medium block">{BUSINESS_CONFIG.hoursText}</span>
                {BUSINESS_CONFIG.is24h && <span className="text-[11px] text-slate-400">{CONTENT.hours.open24Note}</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-heading font-bold text-white text-base">{copy.areaHeading}</h2>
          <div className="flex items-start gap-2 text-xs sm:text-sm">
            <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{BUSINESS_CONFIG.areaServed}</span>
          </div>
          <a
            href={BUSINESS_CONFIG.googleMapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-white transition-colors pt-1"
          >
            <span>{copy.mapLink}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-800/80 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
        <p className="text-center lg:text-left max-w-3xl">
          {t(copy.previewNotice)}{' '}
          <span>{copy.removalText}</span>{' '}
          <a
            href={BUSINESS_CONFIG.author.contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 hover:text-white font-semibold underline underline-offset-4"
          >
            {copy.removalLink}
          </a>
        </p>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span>{copy.credit}</span>
          <a
            href={BUSINESS_CONFIG.author.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 hover:text-white font-semibold underline underline-offset-4 decoration-cyan-500/40 hover:decoration-cyan-400 transition-colors"
          >
            {BUSINESS_CONFIG.author.name}
          </a>
        </div>
      </div>
    </div>
  </footer>
);
