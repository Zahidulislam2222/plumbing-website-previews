import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
// Self-hosted fonts: no request to Google Fonts, so visitors' IP addresses stay on this host.
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>
);
