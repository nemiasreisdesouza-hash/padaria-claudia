import { defineConfig } from 'vite';
import { loja } from './src/dados/cardapio.js';
import { resolverSiteUrl } from './src/comum/site-url.js';
import { renderizar } from './src/render/pagina.js';

/** Monta o HTML a partir do cardápio (no dev e no build). */
function paginaDoCardapio() {
  return {
    name: 'pagina-do-cardapio',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => renderizar(html, { siteUrl: resolverSiteUrl(loja) }),
    },
  };
}

/** No build, põe o CSS dentro do HTML: uma requisição a menos no 4G. */
function cssEmbutido() {
  return {
    name: 'css-embutido',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html'];
      for (const [nome, arquivo] of Object.entries(bundle)) {
        if (!nome.endsWith('.css')) continue;
        const css = String(arquivo.source).replace(/url\((["']?)\.\.\//g, 'url($1./').trim();
        const link = new RegExp(`<link[^>]+href="\\./${nome.replace(/\./g, '\\.')}"[^>]*>`);
        if (!html || !link.test(String(html.source))) this.error(`Não encontrei o <link> de ${nome} no index.html`);
        html.source = String(html.source).replace(link, () => `<style>${css}</style>`);
        delete bundle[nome];
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [paginaDoCardapio(), cssEmbutido()],
  server: { host: '0.0.0.0', port: 5173, strictPort: true, allowedHosts: ['.e2b.app'] },
  preview: { host: '0.0.0.0', port: 4173, strictPort: true, allowedHosts: ['.e2b.app'] },
  build: { target: 'es2022', assetsInlineLimit: 0, modulePreload: { polyfill: false } },
});
