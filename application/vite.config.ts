import { readFileSync } from 'node:fs';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// The manifest is generated from the locale resource so the displayed product name has a
// single source of truth; no manifest file repeats it.
const locale = JSON.parse(readFileSync(new URL('./src/locales/de.json', import.meta.url), 'utf8')) as {
  app: { name: string; description: string };
};

export default defineConfig({
  plugins: [
    react(),
    // Workbox generates the precache manifest from the built, content-hashed asset
    // filenames, so a new build revisions the cache instead of serving a stale shell.
    // autoUpdate is the single deterministic activation path: no update waits for a prompt.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: locale.app.name,
        short_name: locale.app.name,
        description: locale.app.description,
        lang: 'de',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#d4cadb',
        theme_color: '#745b87',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
  server: {
    port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
    open: false,
    proxy: {
      '/api': { target: process.env.BACKEND_URL || 'http://localhost:3002', changeOrigin: true },
      '/health': { target: process.env.BACKEND_URL || 'http://localhost:3002', changeOrigin: true },
      '/ready': { target: process.env.BACKEND_URL || 'http://localhost:3002', changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
