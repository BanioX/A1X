import { defineConfig } from 'vite';

// Relativer Base-Pfad './', damit derselbe Build auf GitHub Pages (/DBX/),
// auf Cloudflare Workers (/) und lokal läuft.
export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  build: { target: 'es2022', sourcemap: true },
});
