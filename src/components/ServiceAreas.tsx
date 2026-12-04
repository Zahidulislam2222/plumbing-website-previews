import React, { useState } from 'react';
import { MapPin, Navigation, Clock, ArrowRight, ExternalLink, Map as MapIcon } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t, type ServiceArea } from '../config/page.ts';
import { MESSAGE_BUTTON_CLASS, MessageLink } from './ContactLink';

const copy = CONTENT.areas;

/** Google Maps loads only after the visitor asks for it, so no IP address goes to Google by default. */
const ClickToLoadMap: React.FC = () => {
  const [loaded, setLoaded] = useState(false);
  if (loaded) {
    return (
      <iframe
        title={t(copy.mapFrameTitle)}
        src={BUSINESS_CONFIG.googleMapsEmbedUrl}
        className="w-full h-full border-0 filter contrast-105"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
        allowFullScreen
      />
    );
  }
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
      <MapIcon className="w-10 h-10 text-cyan-400" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLoaded(true)}
        className="px-5 py-2.5 rounded-xl bg-aqua hover:bg-cyan-300 text-slate-950 text-sm font-black shadow-lg transition-colors"
      >
        {copy.mapLoad}
      </button>
      <p className="text-xs text-slate-300 max-w-sm">{copy.mapNote}</p>
    </div>
  );
};

export const ServiceAreas: React.FC = () => {
  const [selectedArea, setSelectedArea] = useState<ServiceArea | undefined>(BUSINESS_CONFIG.areas[0]);

  return (
    <section id="areas" className="py-24 relative overflow-hidden bg-navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
            <Navigation className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>{BUSINESS_CONFIG.region}</span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">
            {t(BUSINESS_CONFIG.is24h ? copy.headingOpen24 : copy.headingDefault)}
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">{t(copy.intro)}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            {!selectedArea ? (
              <div className="glass-card rounded-2xl p-6 border-cyan-400/40 shadow-xl bg-slate-900/90">
                <h3 className="font-heading font-black text-2xl text-white mb-2">{BUSINESS_CONFIG.areaServed}</h3>
                <p className="text-sm text-slate-300 mb-4">{t(copy.noAreasText)}</p>
                <MessageLink className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold shadow-md transition-all ${MESSAGE_BUTTON_CLASS}`}>
                  <span>{copy.noAreasButton}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </MessageLink>
              </div>
            ) : (
              <>
                <div className="glass-card rounded-2xl p-6 border-cyan-400/40 shadow-xl bg-slate-900/90 relative overflow-hidden" aria-live="polite">
                  <div className="flex items-center justify-end mb-3">
                    <span className="text-xs bg-cyan-950 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded font-mono">
                      {selectedArea.parish}
                    </span>
                  </div>
                  <h3 className="font-heading font-black text-2xl text-white mb-2">{selectedArea.name}</h3>
                  <div className="flex items-center gap-1.5 text-sm text-emerald-300 font-semibold mb-4">
                    <Clock className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    <span>{copy.areaNote}</span>
                  </div>
                  <MessageLink
                    text={t(copy.areaMessage, { area: selectedArea.name })}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold shadow-md transition-all ${MESSAGE_BUTTON_CLASS}`}
                  >
                    <span>{t(copy.areaButton, { area: selectedArea.name })}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </MessageLink>
                </div>

                <fieldset>
                  <legend className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">{copy.chipsLabel}</legend>
                  <div className="flex flex-wrap gap-2">
                    {BUSINESS_CONFIG.areas.map((area) => {
                      const isSelected = selectedArea.name === area.name;
                      return (
                        <button
                          type="button"
                          key={area.slug}
                          onClick={() => setSelectedArea(area)}
                          aria-pressed={isSelected}
                          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-aqua text-slate-950 font-black shadow-lg shadow-cyan-500/25 scale-105'
                              : 'bg-slate-900/80 text-slate-300 border border-slate-700/60 hover:border-cyan-400/50 hover:text-white'
                          }`}
                        >
                          <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-slate-950' : 'text-cyan-400'}`} aria-hidden="true" />
                          <span>{area.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                  <span className="text-amber-400 font-bold">{copy.notListedLabel}</span>
                  <span>{t(copy.notListedText)}</span>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="glass-card rounded-2xl p-2 sm:p-3 border border-cyan-500/20 shadow-2xl overflow-hidden relative">
              <div className="flex items-center justify-between px-3 py-2 text-xs text-slate-300 border-b border-slate-800 mb-2 gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" aria-hidden="true" />
                  <span className="font-semibold text-white">{t(copy.mapTitle)}</span>
                </div>
                <a
                  href={BUSINESS_CONFIG.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-300 hover:text-white flex items-center gap-1 font-medium"
                >
                  <span>{copy.mapOpen}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="w-full h-[380px] sm:h-[450px] rounded-xl overflow-hidden bg-slate-900 relative">
                <ClickToLoadMap />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
