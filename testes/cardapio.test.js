// Protege contra erros ao editar o cardápio e confere o HTML gerado.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loja, categorias, produtos, momentos } from '../src/dados/cardapio.js';
import { renderizar } from '../src/render/pagina.js';

const modelo = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('cardápio: ids únicos, categorias válidas e preços positivos', () => {
  const ids = produtos.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'há um id de produto repetido');
  const cats = new Set(categorias.map((c) => c.id));
  for (const p of produtos) {
    assert.match(p.id, /^[a-z0-9-]+$/, `id com acento/espaço: ${p.id}`);
    assert.ok(cats.has(p.categoria), `${p.id}: categoria "${p.categoria}" não existe`);
    assert.ok(Number.isFinite(p.preco) && p.preco > 0, `${p.id}: preço inválido`);
    assert.ok(p.nome && p.unidade && p.descricao, `${p.id}: falta nome, unidade ou descrição`);
  }
});

test('cardápio: sugestões de mesa apontam para produtos que existem', () => {
  const ids = new Set(produtos.map((p) => p.id));
  for (const m of momentos) for (const i of m.itens) assert.ok(ids.has(i.id), `${m.id}: produto "${i.id}" não existe`);
});

test('loja: WhatsApp no formato 55 + DDD + número', () => {
  assert.match(loja.whatsapp, /^55\d{2}9\d{8}$/);
  assert.equal(loja.telefoneExibicao.replace(/\D/g, ''), loja.whatsapp.slice(2));
});

test('HTML pré-renderizado tem todos os produtos, SEO e nenhum marcador sobrando', () => {
  const html = renderizar(modelo, { siteUrl: 'https://exemplo.com.br/' });
  assert.doesNotMatch(html, /<!--#/);
  for (const p of produtos) assert.ok(html.includes(`data-produto="${p.id}"`), `${p.id} não apareceu`);
  assert.equal(html.match(/<h1[ >]/g).length, 1, 'a página deve ter um único h1');
  assert.match(html, /<link rel="canonical" href="https:\/\/exemplo\.com\.br\/">/);
  assert.match(html, /property="og:image" content="https:\/\/exemplo\.com\.br\/img\/og\.jpg"/);

  const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const padaria = jsonLd['@graph'][0];
  assert.equal(padaria['@type'], 'Bakery');
  assert.equal(padaria.telephone, `+${loja.whatsapp}`);
  const itens = padaria.hasMenu.hasMenuSection.flatMap((s) => s.hasMenuItem);
  assert.equal(itens.length, produtos.length);
  // em modo demonstração o Google não recebe preços de exemplo nem indexa
  assert.equal(itens.every((i) => i.offers === undefined), loja.demonstracao);
  assert.equal(html.includes('content="noindex, nofollow"'), loja.demonstracao);
});

test('sem endereço publicado, não inventa canonical nem og:url', () => {
  const html = renderizar(modelo);
  assert.doesNotMatch(html, /rel="canonical"|og:url|og:image/);
});
