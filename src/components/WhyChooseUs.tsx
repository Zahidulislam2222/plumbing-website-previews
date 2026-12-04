import React, { useEffect, useState, useRef } from 'react';
import { useInView } from 'motion/react';
import { Star, Clock, MapPin, ShieldCheck, BadgeDollarSign, Wrench, Camera, ClipboardCheck } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';

const copy = CONTENT.whyUs;
const TIP_ICONS = { price: BadgeDollarSign, stopcock: Wrench, photo: Camera, check: ClipboardCheck } as const;

/** Counts up to the target once visible; shows the final value at once with reduced motion. */
const CounterValue: React.FC<{ target: number; suffix?: string; decimals?: number }> = ({ target, suffix = '', decimals = 0 }) => {
  // With reduced motion the final value shows at once and the effect never animates.
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [count, setCount] = useState(() => (reducedMotion ? target : 0));
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });

  useEffect(() => {
    if (!isInView || reducedMotion) return;
    const duration = 1600;
    const startTime = performance.now();
    let frame = 0;
    const updateCounter = (currentTime: number) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount((1 - Math.pow(1 - progress, 3)) * target);
      if (progress < 1) frame = requestAnimationFrame(updateCounter);
      else setCount(target);
    };
    frame = requestAnimationFrame(updateCounter);
    return () => cancelAnimationFrame(frame);
  }, [isInView, reducedMotion, target]);

  const finalText = `${decimals > 0 ? target.toFixed(decimals) : target}${suffix}`;
  return (
    <span ref={ref} className="font-heading font-black">
      {/* Screen readers get the final number, not every animation frame. */}
      <span aria-hidden="true">
        {decimals > 0 ? count.toFixed(decimals) : Math.floor(count)}
        {suffix}
      </span>
      <span className="sr-only">{finalText}</span>
    </span>
  );
};

const MetricCard: React.FC<{ icon: React.ReactNode; value: React.ReactNode; label: string; note: string; tone: string }> = ({
  icon,
  value,
  label,
  note,
  tone,
}) => (
  <div className="glass-card rounded-2xl p-6 sm:p-8 text-center border border-cyan-500/20 relative group hover:border-cyan-400/40 transition-colors">
    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mx-auto mb-4 ${tone}`} aria-hidden="true">
      {icon}
    </div>
    <div className="text-3xl sm:text-5xl text-white mb-2 font-black break-words">{value}</div>
    <div className="text-xs sm:text-sm font-bold text-cyan-300 uppercase tracking-wider mb-1">{label}</div>
    <p className="text-xs text-slate-300">{note}</p>
  </div>
);

export const WhyChooseUs: React.FC = () => {
  const m = copy.metrics;
  return (
    <section id="why-us" className="py-24 relative overflow-hidden bg-navy-deep border-y border-cyan-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
            <ShieldCheck className="w-4 h-4 text-cyan-400" aria-hidden="true" />
            <span>{t(copy.badge)}</span>
          </div>
          <h2 className="font-heading font-black text-3xl sm:text-4xl md:text-5xl text-white tracking-tight">{copy.heading}</h2>
          <p className="text-slate-300 text-base sm:text-lg">{t(copy.intro)}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-20">
          <MetricCard
            icon={<Star className="w-6 h-6 fill-amber-400" />}
            tone="bg-amber-500/10 text-amber-400 border-amber-500/20"
            value={<CounterValue target={BUSINESS_CONFIG.reviewCount} />}
            label={m.reviewsLabel}
            note={m.reviewsNote}
          />
          <MetricCard
            icon={<Star className="w-6 h-6" />}
            tone="bg-cyan-500/10 text-aqua border-cyan-500/20"
            value={<CounterValue target={BUSINESS_CONFIG.rating} decimals={1} suffix="★" />}
            label={m.ratingLabel}
            note={m.ratingNote}
          />
          <MetricCard
            icon={<Clock className="w-6 h-6" />}
            tone="bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
            value={<span className="font-heading font-black">{BUSINESS_CONFIG.is24h ? m.hoursValueOpen24 : BUSINESS_CONFIG.hours ? m.hoursValueSet : m.hoursValueUnknown}</span>}
            label={m.hoursLabel}
            note={BUSINESS_CONFIG.hoursText}
          />
          <MetricCard
            icon={<MapPin className="w-6 h-6" />}
            tone="bg-sky-500/10 text-sky-400 border-sky-500/20"
            value={<span className="font-heading font-black text-xl sm:text-2xl leading-tight block">{BUSINESS_CONFIG.region}</span>}
            label={m.areaLabel}
            note={m.areaNote}
          />
        </div>

        <h3 className="font-heading font-black text-2xl sm:text-3xl text-white text-center mb-8">{copy.tipsHeading}</h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {copy.tips.map((tip) => {
            const IconComp = TIP_ICONS[tip.icon as keyof typeof TIP_ICONS];
            return (
              <li
                key={tip.title}
                className="glass-card rounded-2xl p-6 sm:p-8 flex items-start gap-5 border border-cyan-500/15 group hover:border-cyan-400/30 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-900/50 to-blue-900/50 border border-cyan-400/30 flex items-center justify-center text-aqua flex-shrink-0 group-hover:scale-105 transition-transform" aria-hidden="true">
                  <IconComp className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-xl text-white mb-2">{tip.title}</h4>
                  <p className="text-slate-300 text-sm leading-relaxed">{tip.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
