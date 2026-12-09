import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Demo-Build: Titel „A1X Demo“, eigener Name im Manifest, eigener Cache im Service Worker */
function demoFiles(outDir: string): Plugin {
  return {
    name: 'a1x-demo',
    transformIndexHtml: (html) => html.replace('<title>A1X</title>', '<title>A1X Demo</title>').replace('name="apple-mobile-web-app-title" content="A1X"', 'name="apple-mobile-web-app-title" content="A1X Demo"'),
    closeBundle() {
      const sw = join(outDir, 'sw.js');
      const src = readFileSync(sw, 'utf8');
      // eigener Cache-Name: a1x-vN wird a1x-demo-vN, die Nummer zählt mit der Hauptversion
      const out = src.replace(/const CACHE = 'a1x-v(\d+)'/, "const CACHE = 'a1x-demo-v$1'");
      if (out === src) throw new Error('sw.js: Cache-Name nicht gefunden');
      writeFileSync(sw, out);
      const mf = join(outDir, 'manifest.webmanifest');
      const m = JSON.parse(readFileSync(mf, 'utf8')) as Record<string, unknown>;
      writeFileSync(mf, JSON.stringify({ ...m, name: 'A1X Demo', short_name: 'A1X Demo' }, null, 2) + '\n');
    },
  };
}

// Relativer Base-Pfad './', damit derselbe Build auf GitHub Pages (/DBX/),
// auf Cloudflare Workers (/) und lokal läuft.
// Demo: npm run build:demo (Modus „demo“, gleichwertig VITE_DEMO=1) baut nach dist-demo/.
export default defineConfig(({ mode }) => {
  const demo = mode === 'demo' || process.env.VITE_DEMO === '1';
  const outDir = demo ? 'dist-demo' : 'dist';
  return {
    base: './',
    server: { host: true, port: 5173 },
    // fest eingesetzt, damit der Demo-Code im normalen Build ganz wegfällt
    define: { 'import.meta.env.VITE_DEMO': JSON.stringify(demo ? '1' : '') },
    build: { target: 'es2022', sourcemap: true, outDir },
    plugins: demo ? [demoFiles(outDir)] : [],
  };
});
