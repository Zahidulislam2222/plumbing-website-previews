import React from 'react';

const PIPE_PATH =
  'M 60 280 C 120 340, 280 340, 320 250 C 360 160, 290 80, 200 80 C 110 80, 80 160, 150 220 C 220 280, 280 220, 280 180';

/** Lightweight decorative pipe drawing, used on phones, with reduced motion and without WebGL. */
export const PipeIllustration: React.FC = () => (
  <div className="relative w-full h-[360px] sm:h-[420px] flex items-center justify-center p-4" aria-hidden="true">
    <div className="absolute w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl -z-10 animate-pulse" />

    <svg viewBox="0 0 400 400" className="w-full max-w-[340px] drop-shadow-2xl overflow-visible" focusable="false">
      <defs>
        <linearGradient id="chromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--color-chrome-light)' }} />
          <stop offset="30%" style={{ stopColor: 'var(--color-chrome-mid)' }} />
          <stop offset="70%" style={{ stopColor: 'var(--color-chrome-dark)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-chrome-shadow)' }} />
        </linearGradient>
        <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--color-aqua-soft)' }} />
          <stop offset="50%" style={{ stopColor: 'var(--color-aqua)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--color-ocean)' }} />
        </linearGradient>
        <filter id="waterGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <path d={PIPE_PATH} fill="none" stroke="url(#chromeGrad)" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
      <path d={PIPE_PATH} fill="none" className="stroke-navy" strokeWidth="20" strokeLinecap="round" />
      <path
        d={PIPE_PATH}
        fill="none"
        stroke="url(#waterGrad)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray="40 180"
        filter="url(#waterGlow)"
        className="animate-pipe-dash"
      />

      {/* Brass valve fitting */}
      <circle cx="200" cy="80" r="18" className="fill-sun stroke-brass-dark" strokeWidth="4" />
      <line x1="185" y1="80" x2="215" y2="80" className="stroke-brass-shadow" strokeWidth="4" strokeLinecap="round" />
      <line x1="200" y1="65" x2="200" y2="95" className="stroke-brass-shadow" strokeWidth="4" strokeLinecap="round" />

      <g className="animate-water-drop">
        <ellipse cx="280" cy="220" rx="9" ry="14" fill="url(#waterGrad)" filter="url(#waterGlow)" />
        <ellipse cx="280" cy="265" rx="7" ry="11" fill="url(#waterGrad)" opacity="0.8" />
        <circle cx="280" cy="300" r="18" fill="none" className="stroke-aqua animate-ping" strokeWidth="2" opacity="0.4" />
      </g>
    </svg>
  </div>
);
