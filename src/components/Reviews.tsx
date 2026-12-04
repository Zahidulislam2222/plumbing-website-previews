import React, { useState, useEffect, useRef } from 'react';
import { Star, ChevronLeft, ChevronRight, CheckCircle2, ExternalLink, Quote } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { RatingStars } from './RatingStars';

const copy = CONTENT.reviews;

// Shown until the owner's real Google reviews are pasted into the config.
const RatingSummary: React.FC = () => {
  return (
    <div className="glass-card rounded-3xl p-8 sm:p-12 border border-cyan-500/25 text-center max-w-3xl mx-auto">
      <div className="flex justify-center mb-4">
        <RatingStars rating={BUSINESS_CONFIG.rating} starClassName="w-8 h-8" emptyClassName="text-slate-600" />
      </div>
      <div className="font-heading font-black text-6xl sm:text-7xl text-white mb-2">
        {BUSINESS_CONFIG.ratingText}
      </div>
      <p className="text-slate-300 text-base sm:text-lg mb-8">
        {t(copy.summary)}
      </p>
      <a
        href={BUSINESS_CONFIG.googleMapsLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-aqua hover:bg-cyan-300 text-slate-950 text-sm font-black shadow-lg shadow-cyan-500/25 transition-all"
      >
        <span>{copy.link}</span>
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
};

export const Reviews: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  const reviews = BUSINESS_CONFIG.reviews;

  // Auto-scrolling carousel timer
  useEffect(() => {
    if (isPaused || reviews.length === 0) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % reviews.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, reviews.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % reviews.length);
  };

  return (
    <section id="reviews" className="py-24 relative overflow-hidden bg-navy">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span>{copy.badge}</span>
            </div>

            <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">
              {t(copy.heading)}
            </h2>

            <p className="text-slate-300 text-base">
              {t(copy.intro)}
            </p>
          </div>

          {reviews.length > 0 && (
            <div className="flex items-center gap-3">
              <a
                href={BUSINESS_CONFIG.googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-all shadow-sm"
              >
                <span>{t(copy.viewAll)}</span>
                <ExternalLink className="w-4 h-4 text-cyan-400" />
              </a>

              {/* Carousel Arrow Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  aria-label={copy.prevAria}
                  type="button"
                  className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNext}
                  aria-label={copy.nextAria}
                  type="button"
                  className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {reviews.length === 0 ? (
          <RatingSummary />
        ) : (
          <div
            ref={carouselRef}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative"
          >
            {/* Active Card Featured View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((review, i) => {
                const isSlotActive = i === activeIndex % 3;
                return (
                  <div
                    key={review.id}
                    className={`glass-card rounded-2xl p-7 flex flex-col justify-between transition-all duration-300 ${
                      isSlotActive
                        ? 'border-cyan-400 shadow-xl shadow-cyan-500/10 scale-[1.02] bg-slate-900/90'
                        : 'border-cyan-500/15 opacity-90'
                    }`}
                  >
                    <div>
                      {/* Top row: stars + quotation */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center text-amber-400 gap-0.5">
                          {[...Array(review.rating)].map((_, idx) => (
                            <Star key={idx} className="w-4 h-4 fill-amber-400" />
                          ))}
                        </div>
                        <Quote className="w-6 h-6 text-cyan-400/40" />
                      </div>

                      {/* Review text */}
                      <p className="text-sm leading-relaxed mb-6 text-slate-200">
                        "{review.text}"
                      </p>
                    </div>

                    {/* Reviewer info */}
                    <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between">
                      <div>
                        <div className="font-heading font-black text-base text-white flex items-center gap-1.5">
                          <span>{review.name}</span>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="text-xs text-cyan-300/80 font-medium">
                          {review.location}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                          {review.service}
                        </div>
                        <div className="text-[10px] text-slate-500">{review.date}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Carousel Indicator Dots */}
            <div className="flex items-center justify-center gap-2 mt-8">
              {reviews.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={t(copy.slideAria, { index: idx + 1 })}
                  type="button"
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeIndex === idx ? 'w-8 bg-aqua' : 'w-2 bg-slate-700 hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
