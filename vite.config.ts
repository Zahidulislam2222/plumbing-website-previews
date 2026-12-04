import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import site from './config/site.json' with { type: 'json' };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Dev server port lives in config/site.json (dev.port), like the serve port.
  server: { host: '127.0.0.1', port: site.dev.port, strictPort: true },
  build: {
    // Never inline fonts as data: URIs: the CSP allows fonts only from this host (font-src 'self').
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
    // The three.js hero is a lazy chunk (~560 kB, ~140 kB gzip) loaded only on wide screens with
    // motion and WebGL; phones never download it. The default 500 kB warning is expected for it.
    chunkSizeWarningLimit: 600,
  },
});
