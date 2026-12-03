import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

/** Texterkennung (Tesseract) offline mitliefern: Dateien aus node_modules nach public/ocr kopieren */
function ocrAssets() {
  const files: [string, string][] = [
    ['node_modules/tesseract.js/dist/worker.min.js', 'worker.min.js'],
    ['node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js'],
    ['node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js'],
    ['node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js', 'tesseract-core-lstm.wasm.js'],
    ['node_modules/@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz', 'deu.traineddata.gz'],
    ['node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'eng.traineddata.gz'],
  ];
  const copy = () => {
    mkdirSync('public/ocr', { recursive: true });
    for (const [from, to] of files) if (existsSync(from)) copyFileSync(from, 'public/ocr/' + to);
  };
  return { name: 'ocr-assets', buildStart: copy, configureServer: copy };
}

export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short' })) },
  plugins: [
    ocrAssets(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'TechDesk – Service-Techniker App',
        short_name: 'TechDesk',
        description: 'Kalender, Berichte, FSM-Texte, Reiseplanung und Zeiterfassung für Servicetechniker',
        lang: 'de',
        theme_color: '#1E2B50',
        background_color: '#F5F6F9',
        display: 'standalone',
        start_url: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,svg,png}'],
        globIgnores: ['ocr/**'], // groß – erst bei Bedarf laden, dann im Cache
        navigateFallbackDenylist: [/auth\.html/], // Rückkehrseite der Microsoft-Anmeldung immer echt laden
        maximumFileSizeToCacheInBytes: 5_000_000,
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes('/ocr/'),
          handler: 'CacheFirst',
          options: { cacheName: 'ocr', expiration: { maxEntries: 10 } },
        }, {
          // Schrift aus TechDesk selbst (nur die tatsächlich genutzten Zeichensätze werden geladen)
          urlPattern: ({ url }) => url.pathname.endsWith('.woff2'),
          handler: 'CacheFirst',
          options: { cacheName: 'fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
        }],
      },
    }),
  ],
  build: { rollupOptions: { input: { main: 'index.html', auth: 'auth.html' } } },
  test: { environment: 'node' },
});
