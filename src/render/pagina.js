// Pré-renderiza o HTML a partir do cardápio (conteúdo visível sem JavaScript = SEO).
import { loja, categorias, produtos, momentos } from '../dados/cardapio.js';
import { IMAGENS, LOGO_PROPORCAO } from '../comum/imagens.js';
import { dinheiro, paraCentavos } from '../comum/formato.js';
import { icone } from '../comum/icones.js';
import { arcoDeTijolos, cestaDaDoca, ramoDeTrigo, vapor } from './ilustracoes.js';

const esc = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const zapDireto = () =>
  `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent('Olá, Claudia! Vim pelo site do Pão Caseiro 🥖')}`;

const produtosDe = (categoria) => produtos.filter((p) => p.categoria === categoria.id);

function foto(id, { larguras, proporcao }, { sizes, alt, eager = false }) {
  const set = (ext) => larguras.map((w) => `/img/${id}-${w}.${ext} ${w}w`).join(', ');
  const base = larguras[1];
  const carga = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<picture>
    <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
    <source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
    <img src="/img/${id}-${base}.jpg" alt="${esc(alt)}" width="${base}" height="${Math.round(base / proporcao)}" ${carga} decoding="async">
  </picture>`;
}

function seo(siteUrl) {
  const titulo = `${loja.nome} | Pão caseiro por encomenda em ${loja.cidade}`;
  const descricao = `Pão caseiro, rosca, pão recheado e pãezinhos por encomenda em ${loja.cidade}/${loja.uf}. Monte sua cesta e peça direto no WhatsApp da Claudia: ${loja.telefoneExibicao}.`;
  const imagem = siteUrl ? `${siteUrl}img/og.jpg` : '';
  const absoluto = (p) => (siteUrl ? `${siteUrl}${p}` : undefined);

  const padaria = {
    '@type': 'Bakery',
    '@id': `${siteUrl || ''}#padaria`,
    name: loja.nome,
    description: descricao,
    telephone: `+${loja.whatsapp}`,
    url: siteUrl || undefined,
    image: absoluto('img/og.jpg'),
    logo: absoluto('img/logo-560.png'),
    priceRange: 'R$',
    address: { '@type': 'PostalAddress', addressLocality: loja.cidade, addressRegion: loja.uf, addressCountry: 'BR' },
    areaServed: { '@type': 'City', name: loja.cidade },
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: categorias.map((c) => ({
        '@type': 'MenuSection',
        name: c.nome,
        hasMenuItem: produtosDe(c).map((p) => ({
          '@type': 'MenuItem',
          name: p.nome,
          description: p.descricao,
          image: absoluto(`img/${p.id}-540.jpg`),
          offers: loja.demonstracao
            ? undefined
            : { '@type': 'Offer', price: (paraCentavos(p.preco) / 100).toFixed(2), priceCurrency: 'BRL' },
        })),
      })),
    },
    potentialAction: { '@type': 'OrderAction', target: `https://wa.me/${loja.whatsapp}` },
  };
  const dados = {
    '@context': 'https://schema.org',
    '@graph': [padaria, { '@type': 'WebSite', name: loja.nome, url: siteUrl || undefined, inLanguage: 'pt-BR' }],
  };

  return [
    `<title>${esc(titulo)}</title>`,
    `<meta name="description" content="${esc(descricao)}">`,
    `<meta name="robots" content="${loja.demonstracao ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}">`,
    siteUrl && `<link rel="canonical" href="${esc(siteUrl)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="pt_BR">',
    `<meta property="og:site_name" content="${esc(loja.nome)}">`,
    `<meta property="og:title" content="${esc(loja.nome)} — peça pelo WhatsApp">`,
    `<meta property="og:description" content="${esc(descricao)}">`,
    siteUrl && `<meta property="og:url" content="${esc(siteUrl)}">`,
    imagem && `<meta property="og:image" content="${esc(imagem)}">`,
    imagem && '<meta property="og:image:width" content="1200">',
    imagem && '<meta property="og:image:height" content="630">',
    imagem && '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="geo.region" content="BR-${loja.uf}">`,
    `<meta name="geo.placename" content="${esc(loja.cidade)}">`,
    '<meta name="format-detection" content="telephone=no">',
    '<meta name="theme-color" content="#461b07">',
    `<meta name="apple-mobile-web-app-title" content="${esc(loja.nomeCurto)}">`,
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    '<link rel="icon" href="/img/icone-48.png" sizes="48x48" type="image/png">',
    '<link rel="apple-touch-icon" href="/img/icone-180.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    `<script type="application/ld+json">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n  ');
}

function aviso() {
  const { texto, de, ate } = loja.aviso ?? {};
  if (!texto) return '';
  // o script decide antes da primeira pintura, para a página não "pular"
  return `<div class="aviso" data-aviso data-de="${esc(de)}" data-ate="${esc(ate)}" hidden>
    <p>${esc(texto)}</p>
    <button type="button" data-fechar-aviso aria-label="Fechar aviso">${icone('fechar')}</button>
  </div>
  <script>(function(a){var d=new Date(),h=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),v=null;try{v=localStorage.getItem('pcc:aviso:v1')}catch(e){}if(h>=a.dataset.de&&h<=a.dataset.ate&&v!==JSON.stringify(a.dataset.ate))a.hidden=false})(document.querySelector('[data-aviso]'))</script>`;
}

function abertura() {
  const sizes = '(min-width: 900px) 330px, 66vw';
  return `<header class="abertura" id="inicio">
    <picture class="abertura__logo">
      <source type="image/avif" srcset="/img/logo-280.avif 280w, /img/logo-560.avif 560w" sizes="${sizes}">
      <img src="/img/logo-560.webp" srcset="/img/logo-280.webp 280w, /img/logo-560.webp 560w" sizes="${sizes}" alt="${esc(loja.nome)} — logotipo com cesta de pães e ramos de trigo" width="560" height="${Math.round(560 * LOGO_PROPORCAO)}" fetchpriority="high">
    </picture>
    <div class="abertura__texto">
      <p class="saudacao" data-saudacao>Feito com carinho, um pão de cada vez</p>
      <h1>Pão caseiro em ${esc(loja.cidade).replace(/ /g, '&nbsp;')}, <em>do forno da Claudia</em> pra sua mesa</h1>
      <p class="abertura__sub">Escolha na vitrine, monte sua cesta e envie o pedido direto pelo WhatsApp.</p>
      <div class="abertura__acoes">
        <a class="botao botao--casca" href="#vitrine"><span>Escolher meus pães</span>${icone('seta')}</a>
        <button type="button" class="botao botao--linha" data-repetir hidden>${icone('repetir')}<span>Repetir meu último pedido</span></button>
      </div>
    </div>
    <figure class="forno">
      <div class="forno__boca">
        ${foto('destaque', IMAGENS.destaque, {
          sizes: '(min-width: 900px) 360px, 74vw',
          alt: 'Cesta de vime cheia de baguetes, pães caseiros, pãezinhos e rosca saindo do forno',
          eager: true,
        })}
      </div>
      ${arcoDeTijolos()}
      ${vapor()}
    </figure>
  </header>
  <script>try{if(localStorage.getItem('pcc:ultimo:v1'))document.querySelector('.abertura [data-repetir]').hidden=false}catch(e){}</script>`;
}

function trilho() {
  return `<nav class="trilho" aria-label="Seções do cardápio" data-trilho>
    <a class="trilho__marca" href="#inicio" aria-label="Voltar ao topo"><img src="/img/logo-120.webp" alt="" width="44" height="${Math.round(44 * LOGO_PROPORCAO)}" loading="lazy"></a>
    <div class="trilho__rolagem">
      ${categorias.map((c) => `<a class="trilho__link" href="#cat-${c.id}">${esc(c.nome)}</a>`).join('\n      ')}
      <a class="trilho__link" href="#mesa">Monte sua mesa</a>
    </div>
  </nav>`;
}

function contador(id, nome) {
  return `<div class="contador" role="group" aria-label="Quantidade de ${esc(nome)} na cesta" hidden>
      <button type="button" data-menos="${id}" aria-label="Tirar um ${esc(nome)}">${icone('menos')}</button>
      <output data-qtd-de="${id}">0</output>
      <button type="button" data-mais="${id}" aria-label="Pôr mais um ${esc(nome)}">${icone('mais')}</button>
    </div>`;
}

function cartao(p, indice) {
  return `<li class="pao" data-produto="${p.id}">
    <div class="pao__foto">
      ${foto(p.id, IMAGENS.cartao, { sizes: '(min-width: 900px) 230px, (min-width: 600px) 30vw, 44vw', alt: p.foto ?? p.nome, eager: false })}
      ${p.etiqueta ? `<span class="pao__dica">${esc(p.etiqueta)}</span>` : ''}
      <span class="pao__carimbo" aria-hidden="true">na cesta</span>
    </div>
    <div class="pao__tabua" aria-hidden="true"></div>
    <p class="preco preco--${indice % 2 ? 'b' : 'a'}"><strong>${dinheiro(paraCentavos(p.preco))}</strong><span>${esc(p.unidade)}</span></p>
    <h4 class="pao__nome">${esc(p.nome)}</h4>
    <p class="pao__desc">${esc(p.descricao)}</p>
    <div class="pao__acao" data-acao="${p.id}">
      <button type="button" class="pao__por" data-adicionar="${p.id}" aria-label="Pôr ${esc(p.nome)} na cesta">${icone('cesta')}<span>Pôr na cesta</span></button>
      ${contador(p.id, p.nome)}
    </div>
  </li>`;
}

function vitrine() {
  let indice = 0;
  return `<section class="vitrine" id="vitrine" aria-labelledby="vitrine-titulo">
    <div class="cabeca">
      ${ramoDeTrigo('trigo--esq')}
      <h2 id="vitrine-titulo">Nossa vitrine</h2>
      ${ramoDeTrigo('trigo--dir')}
      <p>Toque em <strong>pôr na cesta</strong> e a comanda se monta sozinha.</p>
    </div>
    ${loja.demonstracao ? '<p class="nota-demo">Cardápio de demonstração: preços e fotos ainda serão confirmados pela Claudia.</p>' : ''}
    ${categorias
      .map((c) => {
        const lista = produtosDe(c);
        if (!lista.length) return '';
        return `<section class="categoria" id="cat-${c.id}" aria-labelledby="t-${c.id}">
      <h3 class="fita" id="t-${c.id}">${esc(c.nome)}</h3>
      <p class="categoria__chamada">${esc(c.chamada)}</p>
      <ul class="prateleiras">
        ${lista.map((p) => cartao(p, indice++)).join('\n')}
      </ul>
    </section>`;
      })
      .join('\n')}
    <noscript><p class="nota-demo">Para montar a cesta, ative o JavaScript — ou peça direto pelo <a href="${esc(zapDireto())}">WhatsApp</a>.</p></noscript>
  </section>`;
}

function mesa() {
  return `<section class="mesa" id="mesa" aria-labelledby="mesa-titulo">
    <div class="mesa__cartao" data-mesa>
      <p class="mesa__mao">Vai receber visita?</p>
      <h2 id="mesa-titulo">Monte sua mesa</h2>
      <p class="mesa__intro">Diga quantos vão comer e a gente sugere quanto pão pedir.</p>
      <div class="mesa__pessoas">
        <span id="mesa-pessoas">Pessoas à mesa</span>
        <div class="contador contador--grande" role="group" aria-labelledby="mesa-pessoas">
          <button type="button" data-pessoas="-1" aria-label="Uma pessoa a menos">${icone('menos')}</button>
          <output data-pessoas-total>4</output>
          <button type="button" data-pessoas="1" aria-label="Uma pessoa a mais">${icone('mais')}</button>
        </div>
      </div>
      <fieldset class="momentos">
        <legend class="sr-only">Qual é o momento?</legend>
        ${momentos
          .map(
            (m, i) =>
              `<label><input type="radio" name="momento" value="${m.id}"${i === 0 ? ' checked' : ''}><span>${icone(m.icone)}${esc(m.nome)}</span></label>`,
          )
          .join('\n        ')}
      </fieldset>
      <ul class="mesa__lista" data-sugestao aria-live="polite"></ul>
      <button type="button" class="botao botao--casca botao--cheio" data-por-mesa>${icone('cesta')}<span>Pôr tudo na cesta</span><strong data-mesa-total></strong></button>
    </div>
  </section>`;
}

function como() {
  const passos = [
    ['Encha a cesta', 'Escolha na vitrine ou deixe o “Monte sua mesa” sugerir.'],
    ['Diga quando e onde', 'Dia, horário e se vai retirar ou quer receber em casa.'],
    ['Envie no WhatsApp', 'A mensagem já vai prontinha. A Claudia confirma tudo com você.'],
  ];
  return `<section class="como" aria-labelledby="como-titulo">
    <h2 id="como-titulo">Como pedir</h2>
    <ol class="passos">
      ${passos
        .map(
          ([t, d], i) => `<li>
        <span class="passo__num" aria-hidden="true">${i + 1}</span>
        <div><h3>${t}</h3><p>${d}</p></div>
      </li>`,
        )
        .join('\n      ')}
    </ol>
  </section>`;
}

function bilhete() {
  return `<aside class="bilhete" aria-label="Recado da Claudia">
    <div class="bilhete__papel">
      <p>${esc(loja.bilhete)}</p>
      <p class="bilhete__assinatura">com carinho, Claudia</p>
    </div>
    <a class="botao botao--zap" href="${esc(zapDireto())}" target="_blank" rel="noopener">${icone('zap')}<span>Conversar com a Claudia</span></a>
  </aside>`;
}

function rodape() {
  const ano = new Date().getFullYear();
  return `<footer class="rodape">
    <img src="/img/logo-280.webp" alt="" width="140" height="${Math.round(140 * LOGO_PROPORCAO)}" loading="lazy">
    <p class="rodape__nome">${esc(loja.nome)}</p>
    <p>Pão caseiro por encomenda em ${esc(loja.cidade)}/${esc(loja.uf)}</p>
    <p><a class="nao-quebra" href="tel:+${loja.whatsapp}">${esc(loja.telefoneExibicao)}</a></p>
    <p class="rodape__nota">${loja.demonstracao ? 'Fotos ilustrativas. ' : ''}© ${ano} ${esc(loja.nome)}</p>
  </footer>`;
}

function doca() {
  return `<nav class="doca" aria-label="Atalhos">
    <a class="doca__item" href="#vitrine">${icone('vitrine')}<span>Vitrine</span></a>
    <button type="button" class="doca__cesta" data-abrir-comanda aria-haspopup="dialog">
      <span class="doca__bola">${cestaDaDoca()}<span class="doca__qtd" data-doca-qtd hidden>0</span></span>
      <span class="doca__total" data-doca-total>Sua cesta</span>
    </button>
    <a class="doca__item" href="${esc(zapDireto())}" target="_blank" rel="noopener">${icone('zap')}<span>Claudia</span></a>
  </nav>`;
}

function opcoes(nome, valores) {
  return valores
    .map(
      ([valor, rotulo, ic], i) =>
        `<label class="ficha"><input type="radio" name="${nome}" value="${esc(valor)}"${i === 0 ? ' checked' : ''}><span>${ic ? icone(ic) : ''}${esc(rotulo)}</span></label>`,
    )
    .join('');
}

function comanda() {
  const modos = [
    loja.aceitaRetirada && ['retirada', 'Vou retirar', 'sacola'],
    loja.aceitaEntrega && ['entrega', 'Quero entrega', 'moto'],
  ].filter(Boolean);
  return `<dialog class="comanda" data-comanda aria-labelledby="comanda-titulo">
    <div class="comanda__folha">
      <div class="comanda__topo" data-puxar>
        <span class="comanda__puxador" aria-hidden="true"></span>
        <div>
          <p class="comanda__marca">${esc(loja.nome)}</p>
          <h2 id="comanda-titulo" tabindex="-1">Sua comanda</h2>
        </div>
        <button type="button" class="comanda__fechar" data-fechar aria-label="Fechar comanda">${icone('fechar')}</button>
      </div>
      <div class="comanda__corpo" data-corpo>
        <div class="comanda__vazia" data-vazia hidden>
          <div class="comanda__cesto" aria-hidden="true">${cestaDaDoca()}</div>
          <p>Sua cesta ainda está vazia.</p>
          <button type="button" class="botao botao--casca" data-ver-vitrine>Ver a vitrine</button>
          <button type="button" class="botao botao--linha" data-repetir hidden>${icone('repetir')}<span>Repetir meu último pedido</span></button>
        </div>
        <form class="comanda__form" data-form novalidate>
          <ul class="itens" data-itens></ul>
          <fieldset class="campo">
            <legend>Para quando?</legend>
            <div class="fichas fichas--rolam" data-datas></div>
            <input type="date" name="outraData" class="campo__entrada" aria-label="Escolher outra data" hidden>
          </fieldset>
          <fieldset class="campo">
            <legend>Em qual horário?</legend>
            <div class="fichas">${opcoes('periodo', loja.periodos.map((p) => [p, p]))}</div>
          </fieldset>
          <fieldset class="campo">
            <legend>Como prefere receber?</legend>
            <div class="fichas fichas--iguais">${opcoes('modo', modos)}</div>
          </fieldset>
          <div class="campo campo--entrega" data-entrega hidden>
            <label>Rua e número<input type="text" class="campo__entrada" name="endereco" autocomplete="address-line1" enterkeyhint="done" maxlength="120" aria-describedby="erro-endereco"></label>
            <p class="erro" id="erro-endereco" data-erro="endereco" hidden>Informe o endereço para a entrega.</p>
            <label>Bairro<input type="text" class="campo__entrada" name="bairro" autocomplete="address-level3" enterkeyhint="done" maxlength="60"></label>
            <p class="dica">Taxa de entrega ${esc(loja.taxaEntrega)}.</p>
          </div>
          <fieldset class="campo">
            <legend>Pagamento</legend>
            <div class="fichas">${opcoes('pagamento', loja.pagamentos.map((p) => [p, p]))}</div>
          </fieldset>
          <label class="campo" data-troco hidden>Troco para quanto? <small>(opcional)</small><input type="text" class="campo__entrada" name="troco" inputmode="decimal" enterkeyhint="done" placeholder="Ex.: 100" maxlength="12"></label>
          <label class="campo">Seu nome<input type="text" class="campo__entrada" name="nome" autocomplete="name" enterkeyhint="done" maxlength="60" required aria-describedby="erro-nome"></label>
          <p class="erro" id="erro-nome" data-erro="nome" hidden>Diga seu nome para a Claudia saber de quem é o pedido.</p>
          <label class="campo">Recado pra Claudia <small>(opcional)</small><textarea class="campo__entrada" name="obs" rows="2" maxlength="300" placeholder="Ex.: bem assado, sem orégano…"></textarea></label>
        </form>
        <div class="enviado" data-enviado hidden>
          <div class="enviado__selo" aria-hidden="true">${icone('certo')}</div>
          <h3>Quase lá!</h3>
          <p>Agora é só tocar em <strong>enviar</strong> dentro do WhatsApp. A Claudia responde confirmando.</p>
          <a class="botao botao--zap" data-reenviar href="https://wa.me/${loja.whatsapp}" target="_blank" rel="noopener">${icone('zap')}<span>Abrir o WhatsApp de novo</span></a>
          <button type="button" class="botao botao--casca" data-esvaziar>Já enviei — esvaziar a cesta</button>
          <button type="button" class="botao botao--linha" data-voltar>Voltar à comanda</button>
        </div>
      </div>
      <div class="comanda__rodape" data-rodape>
        <p class="comanda__total"><span>Total dos pães<small data-obs-taxa hidden>+ entrega ${esc(loja.taxaEntrega)}</small></span><strong data-total>R$ 0,00</strong></p>
        <a class="botao botao--zap botao--cheio" data-enviar href="https://wa.me/${loja.whatsapp}" target="_blank" rel="noopener">${icone('zap')}<span>Enviar pedido no WhatsApp</span></a>
      </div>
    </div>
  </dialog>`;
}

export function renderizar(html, { siteUrl = '' } = {}) {
  const partes = { seo: () => seo(siteUrl), aviso, abertura, trilho, vitrine, mesa, como, bilhete, rodape, doca, comanda };
  return html.replace(/<!--#([\w-]+)-->/g, (_, nome) => {
    if (!partes[nome]) throw new Error(`Parte desconhecida no index.html: ${nome}`);
    return partes[nome]();
  });
}
