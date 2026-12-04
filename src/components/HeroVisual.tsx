import React, { Suspense, lazy, useEffect, useState } from 'react';
import { PipeIllustration } from './PipeIllustration';

// three.js is about 565 KB. It is fetched only when the 3D scene will actually run:
// a wide screen, motion allowed and a WebGL context available. Phones, reduced-motion
// visitors and browsers without WebGL get the still SVG and never download three.js.
const Hero3D = lazy(() => import('./Hero3D').then((m) => ({ default: m.Hero3D })));

const DESKTOP_QUERY = '(min-width: 768px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function shouldUse3D(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia(DESKTOP_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches &&
    hasWebGL()
  );
}

export const HeroVisual: React.FC = () => {
  const [use3D, setUse3D] = useState(false);

  useEffect(() => {
    const update = () => setUse3D(shouldUse3D());
    update();
    const queries = [window.matchMedia(DESKTOP_QUERY), window.matchMedia(REDUCED_MOTION_QUERY)];
    queries.forEach((q) => q.addEventListener('change', update));
    return () => queries.forEach((q) => q.removeEventListener('change', update));
  }, []);

  if (!use3D) return <PipeIllustration />;
  return (
    <Suspense fallback={<div className="w-full h-[440px] lg:h-[540px]" />}>
      <Hero3D />
    </Suspense>
  );
};
