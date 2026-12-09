import { defineConfig, type Plugin } from 'vite';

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
export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  build: { target: 'es2022', sourcemap: true },
  plugins: [preloadLater()],
});
