// Gera tudo o que é "derivado": fotos para celular, logo, ícones, prévia do
// WhatsApp (og.jpg), fontes recortadas, manifest, robots.txt e sitemap.xml.
// Roda sozinho antes de `npm run dev` e `npm run build`.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import { loja, produtos } from '../src/dados/cardapio.js';
import { IMAGENS } from '../src/comum/imagens.js';
import { resolverSiteUrl } from '../src/comum/site-url.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const caminho = (...p) => join(RAIZ, ...p);
const FORCAR = process.argv.includes('--forcar');
const CREME = '#fcecd8';
const LOGO = caminho('assets/logo/logo.webp');

for (const pasta of ['public/img', 'public/fontes']) mkdirSync(caminho(pasta), { recursive: true });

const atualizado = (saida, ...origens) =>
  !FORCAR && existsSync(saida) && origens.every((o) => statSync(saida).mtimeMs >= statSync(o).mtimeMs);

// Fotos e logo são comparados pelo CONTEÚDO: uma foto copiada do celular costuma
// manter a data antiga, e mesmo assim precisa substituir a que está no site.
const REGISTRO = caminho('assets/geradas.json');
const registro = existsSync(REGISTRO) ? JSON.parse(readFileSync(REGISTRO, 'utf8')) : {};
const digital = (ajustes, ...arquivos) => {
  const h = createHash('sha1').update(JSON.stringify(ajustes));
  for (const arquivo of arquivos) h.update(readFileSync(arquivo));
  return h.digest('hex').slice(0, 16);
};

const origemDaFoto = (id) =>
  ['jpg', 'jpeg', 'png', 'webp'].map((e) => caminho('assets/fotos', `${id}.${e}`)).find(existsSync);

/** Sem foto ainda? Usa o logo sobre fundo creme como provisória. */
async function fotoProvisoria() {
  const logo = await sharp(LOGO).resize({ width: 760 }).toBuffer();
  return sharp({ create: { width: 1000, height: 1250, channels: 3, background: CREME } })
    .composite([{ input: logo, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function gerarFoto(id, { larguras, proporcao }) {
  let origem = origemDaFoto(id);
  if (!origem) console.warn(`  ⚠ sem foto para "${id}" — usando o logo como provisória`);
  const versao = digital([larguras, proporcao, IMAGENS.miniatura], origem ?? LOGO);
  const maior = caminho('public/img', `${id}-${larguras.at(-1)}.avif`);
  if (!FORCAR && registro[id] === versao && existsSync(maior)) return false;
  origem ??= await fotoProvisoria();
  for (const largura of larguras) {
    const base = sharp(origem)
      .rotate() // respeita a orientação das fotos tiradas no celular
      .resize({ width: largura, height: Math.round(largura / proporcao), fit: 'cover' });
    const saida = (ext) => caminho('public/img', `${id}-${largura}.${ext}`);
    await base.clone().avif({ quality: 52, effort: 4 }).toFile(saida('avif'));
    await base.clone().webp({ quality: 74 }).toFile(saida('webp'));
    await base.clone().jpeg({ quality: 76, mozjpeg: true }).toFile(saida('jpg'));
  }
  await sharp(origem)
    .rotate()
    .resize(IMAGENS.miniatura, IMAGENS.miniatura, { fit: 'cover' })
    .webp({ quality: 72 })
    .toFile(caminho('public/img', `${id}-mini.webp`));
  registro[id] = versao;
  return true;
}

/** Textura sutil de papel (sempre igual: gerador pseudoaleatório com semente). */
async function gerarGrao() {
  const saida = caminho('public/img/grao.png');
  if (!FORCAR && existsSync(saida)) return;
  const lado = 72;
  const pixels = Buffer.alloc(lado * lado * 4);
  let semente = 2027;
  const sorteio = () => (semente = (semente * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < lado * lado; i++) pixels.set([120, 62, 18, Math.floor(sorteio() * 4) * 7], i * 4);
  await sharp(pixels, { raw: { width: lado, height: lado, channels: 4 } }).png({ palette: true, compressionLevel: 9 }).toFile(saida);
}

async function gerarMarca() {
  const ultimo = caminho('public/img/og.jpg');
  const destaque = origemDaFoto('destaque');
  const versao = digital(IMAGENS.logo, LOGO, ...(destaque ? [destaque] : []));
  if (!FORCAR && registro.marca === versao && existsSync(ultimo)) return;

  for (const largura of IMAGENS.logo) {
    const base = sharp(LOGO).resize({ width: largura });
    await base.clone().avif({ quality: 60, effort: 4 }).toFile(caminho(`public/img/logo-${largura}.avif`));
    await base.clone().webp({ quality: 86, alphaQuality: 100 }).toFile(caminho(`public/img/logo-${largura}.webp`));
  }
  await sharp(LOGO).resize({ width: 560 }).png({ compressionLevel: 9, palette: true }).toFile(caminho('public/img/logo-560.png'));

  const icone = async (tamanho, escala, nome) => {
    const logo = await sharp(LOGO).resize({ width: Math.round(tamanho * escala) }).toBuffer();
    await sharp({ create: { width: tamanho, height: tamanho, channels: 3, background: CREME } })
      .composite([{ input: logo, gravity: 'center' }])
      .png({ compressionLevel: 9, palette: true })
      .toFile(caminho('public/img', nome));
  };
  await icone(48, 0.98, 'icone-48.png');
  await icone(180, 0.92, 'icone-180.png');
  await icone(192, 0.92, 'icone-192.png');
  await icone(512, 0.92, 'icone-512.png');
  await icone(512, 0.72, 'icone-mascara-512.png');

  // Prévia 1200×630 (aparece quando o link é compartilhado).
  const logo = await sharp(LOGO).resize({ width: 560 }).toBuffer();
  const largura = 500;
  const altura = 570;
  const arco = `M0 ${altura}V${largura / 2}a${largura / 2} ${largura / 2} 0 0 1 ${largura} 0V${altura}Z`;
  const foto = await sharp(destaque ?? (await fotoProvisoria()))
    .resize(largura, altura, { fit: 'cover' })
    .composite([{ input: Buffer.from(`<svg width="${largura}" height="${altura}"><path d="${arco}" fill="#000"/></svg>`), blend: 'dest-in' }])
    .png()
    .toBuffer();
  const moldura = Buffer.from(
    `<svg width="1200" height="630"><path d="M646 608V288a262 262 0 0 1 524 0V608" fill="none" stroke="#d49a4e" stroke-width="5"/>` +
      `<rect x="0" y="608" width="1200" height="22" fill="#461b07"/></svg>`,
  );
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: CREME } })
    .composite([
      { input: foto, left: 658, top: 38 },
      { input: moldura, left: 0, top: 0 },
      { input: logo, left: 44, top: 37 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(ultimo);
  registro.marca = versao;
}

/** Recorta as fontes só com os caracteres do português (menos dados no 4G). */
async function gerarFontes() {
  const faixa = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('');
  const texto = `${faixa(0x20, 0x7e)}${faixa(0xa0, 0xff)}ŒœŸ‘’‚“”„–—…•‹›€`;
  const fontes = [
    ['fraunces', 'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2', { wght: 650 }],
    ['figtree', 'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'],
    ['kalam', 'node_modules/@fontsource/kalam/files/kalam-latin-700-normal.woff2'],
  ];
  for (const [nome, origem, eixos] of fontes) {
    const saida = caminho('public/fontes', `${nome}.woff2`);
    if (atualizado(saida, caminho(origem))) continue;
    const fonte = await subsetFont(readFileSync(caminho(origem)), texto, {
      targetFormat: 'woff2',
      ...(eixos && { variationAxes: eixos }),
    });
    writeFileSync(saida, fonte);
  }
}

function gerarArquivosDeSeo() {
  const siteUrl = resolverSiteUrl(loja);
  const manifest = {
    name: loja.nome,
    short_name: loja.nomeCurto,
    description: `Encomende pão caseiro em ${loja.cidade}/${loja.uf} pelo WhatsApp.`,
    lang: 'pt-BR',
    start_url: './',
    scope: './',
    display: 'standalone',
    orientation: 'portrait',
    background_color: CREME,
    theme_color: '#461b07',
    categories: ['food', 'shopping'],
    icons: [
      { src: 'img/icone-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'img/icone-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'img/icone-mascara-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  writeFileSync(caminho('public/site.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(
    caminho('public/robots.txt'),
    `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}sitemap.xml\n` : ''}`,
  );
  if (!siteUrl) rmSync(caminho('public/sitemap.xml'), { force: true });
  else {
    const hoje = new Date().toISOString().slice(0, 10);
    writeFileSync(
      caminho('public/sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}</loc><lastmod>${hoje}</lastmod></url>\n</urlset>\n`,
    );
  }
}

const inicio = Date.now();
let geradas = 0;
if (await gerarFoto('destaque', IMAGENS.destaque)) geradas++;
for (const produto of produtos) {
  if (await gerarFoto(produto.id, IMAGENS.cartao)) geradas++;
}
await gerarMarca();
await gerarGrao();
await gerarFontes();
gerarArquivosDeSeo();
writeFileSync(REGISTRO, `${JSON.stringify(registro, null, 2)}\n`);
console.log(`✓ imagens, fontes e SEO prontos (${geradas} foto(s) processada(s), ${Date.now() - inicio} ms)`);
