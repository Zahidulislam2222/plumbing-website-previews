import React, { useState } from 'react';
import { Phone, X } from 'lucide-react';
import { CONTENT, t } from '../config/page.ts';
import { CallLink, ChannelIcon, CHANNEL_TEXT, MESSAGE_BUTTON_CLASS, MessageLink } from './ContactLink';

export const FloatingActions: React.FC = () => {
  const [tooltipDismissed, setTooltipDismissed] = useState(false);

  return (
    <>
      {/* Desktop floating message button (bottom-right) */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 items-end flex-col gap-2">
        {!tooltipDismissed && (
          <div className="relative bg-slate-900/95 text-slate-100 text-xs font-semibold px-3.5 py-1.5 rounded-xl border border-cyan-500/30 shadow-2xl backdrop-blur-md flex items-center gap-2">
            <span>{t(CHANNEL_TEXT.tooltip)}</span>
            <button
              type="button"
              onClick={() => setTooltipDismissed(true)}
              className="text-slate-300 hover:text-white ml-1 p-0.5 rounded"
              aria-label={CONTENT.nav.dismissTipAria}
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        )}

        <MessageLink
          ariaLabel={t(CHANNEL_TEXT.aria)}
          className={`group relative w-14 h-14 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-600/50 hover:scale-110 active:scale-95 transition-all ${MESSAGE_BUTTON_CLASS}`}
        >
          <ChannelIcon className="w-7 h-7 relative z-10" />
        </MessageLink>
      </div>

      {/* Mobile sticky bottom bar (< 768px) */}
      <div data-call-bar className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-cyan-500/20 px-4 py-3 shadow-2xl shadow-navy-ink">
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          <CallLink
            className="shine-sweep flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-sun text-slate-950 font-heading font-black text-sm shadow-md active:scale-95 transition-transform"
          >
            <Phone className="w-4 h-4 fill-slate-950" aria-hidden="true" />
            <span>{CONTENT.nav.callNow}</span>
          </CallLink>
          <MessageLink
            className={`shine-sweep flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-heading font-black text-sm shadow-md active:scale-95 transition-transform ${MESSAGE_BUTTON_CLASS}`}
          >
            <ChannelIcon className="w-4 h-4" />
            <span>{CHANNEL_TEXT.button}</span>
          </MessageLink>
        </div>
      </div>
    </>
  );
};
