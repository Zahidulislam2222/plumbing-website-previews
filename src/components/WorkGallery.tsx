import React from 'react';
import { Camera, ImageOff } from 'lucide-react';
import { CONTENT, t } from '../config/page.ts';

const copy = CONTENT.gallery;

/**
 * Placeholder for the business's own job photos. No stock photo is shown as the
 * business's work; tiles say plainly that they are empty.
 */
export const WorkGallery: React.FC = () => (
  <section id="gallery" className="py-24 relative overflow-hidden bg-navy-deep">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
          <Camera className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          <span>{copy.badge}</span>
        </div>
        <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">{copy.heading}</h2>
        <p className="text-slate-300 text-base sm:text-lg">{t(copy.intro)}</p>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {copy.tiles.map((title, index) => (
          <li
            key={title}
            className={`glass-card rounded-2xl border border-dashed border-cyan-500/30 flex flex-col items-center justify-center text-center gap-3 p-8 min-h-56 ${
              index < 2 ? 'lg:col-span-1 sm:col-span-1' : ''
            }`}
          >
            <span className="w-12 h-12 rounded-xl bg-slate-900/80 border border-slate-700 flex items-center justify-center text-slate-300" aria-hidden="true">
              <ImageOff className="w-6 h-6" />
            </span>
            <span className="font-heading font-black text-lg text-white">{title}</span>
            <span className="text-xs uppercase tracking-wider font-semibold text-amber-300">{copy.placeholderLabel}</span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
