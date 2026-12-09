import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Demo-Build: Titel „Space Explorer X Demo“, eigener Name im Manifest, eigener Cache im Service Worker */
function demoFiles(outDir: string): Plugin {
  return {
    name: 'a1x-demo',
    transformIndexHtml: (html) => html.replace('<title>Space Explorer X</title>', '<title>Space Explorer X Demo</title>').replace('name="apple-mobile-web-app-title" content="Explorer X"', 'name="apple-mobile-web-app-title" content="Explorer X Demo"'),
    closeBundle() {
      const sw = join(outDir, 'sw.js');
      const src = readFileSync(sw, 'utf8');
      // eigener Cache-Name: a1x-vN wird a1x-demo-vN, die Nummer zählt mit der Hauptversion
      const out = src.replace(/const CACHE = 'a1x-v(\d+)'/, "const CACHE = 'a1x-demo-v$1'");
      if (out === src) throw new Error('sw.js: Cache-Name nicht gefunden');
      writeFileSync(sw, out);
      const mf = join(outDir, 'manifest.webmanifest');
      const m = JSON.parse(readFileSync(mf, 'utf8')) as Record<string, unknown>;
      writeFileSync(mf, JSON.stringify({ ...m, name: 'Space Explorer X Demo', short_name: 'Explorer X Demo' }, null, 2) + '\n');
    },
  };
}

/* Der Einstieg (src/brand/start.ts) lädt das Intro und danach das Spiel mit import(). Damit beide nicht erst dann aus
   dem Netz kommen, holt der Browser sie gleich mit der Seite: modulepreload für die Skripte, preload für ihre
   Gestaltung. Ausgeführt wird erst, wenn start.ts es will. */
const preloadLater = (): Plugin => ({
  name: 'a1x-preload-later',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(_html, { bundle, chunk }) {
      if (!bundle || !chunk) return;
      const js = new Set<string>(),
        css = new Set<string>();
      const add = (f: string): void => {
        const c = bundle[f];
        if (js.has(f) || f === chunk.fileName || c?.type !== 'chunk') return;
        js.add(f);
        c.viteMetadata?.importedCss.forEach((x) => css.add(x));
        c.imports.forEach(add);
      };
      chunk.dynamicImports.forEach(add);
      return [
        ...[...js].map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: './' + f }, injectTo: 'head' as const })),
        ...[...css].map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'style', crossorigin: true, href: './' + f }, injectTo: 'head' as const })),
      ];
    },
  },
});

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
    plugins: demo ? [preloadLater(), demoFiles(outDir)] : [preloadLater()],
  };
});
