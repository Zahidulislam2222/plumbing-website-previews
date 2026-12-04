import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Never inline fonts as data: URIs: the CSP allows fonts only from this host (font-src 'self').
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
    // The three.js hero is a lazy chunk (~560 kB, ~140 kB gzip) loaded only on wide screens with
    // motion and WebGL; phones never download it. The default 500 kB warning is expected for it.
    chunkSizeWarningLimit: 600,
  },
});
