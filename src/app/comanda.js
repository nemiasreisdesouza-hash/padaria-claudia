// A comanda: revisão da cesta, quando/onde/como pagar e envio pelo WhatsApp.
import { dinheiro, descreverData, isoLocal, paraCentavos, somarDias } from '../comum/formato.js';
import { icone } from '../comum/icones.js';
import { CHAVES } from './armazem.js';
import { detalharItens, linkWhatsApp, montarMensagem } from './pedido.js';
import { sanear } from './cesta.js';

const esc = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const APELIDOS = { 'véspera de Natal': 'véspera 🎄', Natal: 'Natal 🎄', 'véspera de Ano Novo': 'réveillon', 'Ano Novo': 'Ano Novo' };
const LEMBRAR = ['nome', 'modo', 'endereco', 'bairro', 'pagamento', 'periodo'];

export function iniciarComanda({ loja, cesta, porId, armazem, anunciar }) {
  const dialogo = document.querySelector('[data-comanda]');
  const $ = (s) => dialogo.querySelector(s);
  const form = $('[data-form]');
  const lista = $('[data-itens]');
  const datas = $('[data-datas]');
  const outraData = form.elements.namedItem('outraData');
  const vazia = $('[data-vazia]');
  const enviado = $('[data-enviado]');
  const rodape = $('[data-rodape]');
  const enviar = $('[data-enviar]');
  const linhas = new Map();
  let vista = 'pedido';
  let aoFechar = null;

  const hoje = () => isoLocal(new Date());

  /* ---------- itens ---------- */
  function criarLinha(id) {
    const produto = porId.get(id);
    const nome = esc(produto.nome);
    const li = document.createElement('li');
    li.className = 'item';
    li.innerHTML = `
      <img class="item__foto" src="img/${id}-mini.webp" alt="" width="56" height="62">
      <div>
        <div class="item__linha"><span class="item__nome">${nome}</span><span class="item__pontos"></span><span class="item__preco"></span></div>
        <span class="item__detalhe">${esc(produto.unidade)} · ${dinheiro(paraCentavos(produto.preco))}</span>
        <div class="item__controles">
          <div class="contador" role="group" aria-label="Quantidade de ${nome}">
            <button type="button" data-menos="${id}" aria-label="Tirar um ${nome}">${icone('menos')}</button>
            <output></output>
            <button type="button" data-mais="${id}" aria-label="Pôr mais um ${nome}">${icone('mais')}</button>
          </div>
          ${produto.fatiavel ? `<label class="fatiar"><input type="checkbox" data-fatiar="${id}"><span>${icone('tesoura')}Fatiar</span></label>` : ''}
        </div>
      </div>`;
    return li;
  }

  function pintarItens() {
    const itens = detalharItens(cesta.itens, porId);
    const presentes = new Set(itens.map((i) => i.id));
    for (const [id, li] of linhas) {
      if (presentes.has(id)) continue;
      if (li.contains(document.activeElement)) $('h2').focus({ preventScroll: true });
      li.remove();
      linhas.delete(id);
    }
    for (const { id, qtd, fatiado, subtotal } of itens) {
      let li = linhas.get(id);
      if (!li) {
        li = criarLinha(id);
        linhas.set(id, li);
        lista.append(li);
      }
      li.querySelector('output').textContent = qtd;
      li.querySelector('.item__preco').textContent = dinheiro(subtotal);
      const fatiar = li.querySelector('[data-fatiar]');
      if (fatiar) fatiar.checked = fatiado;
    }
  }

  /* ---------- datas ---------- */
  function montarDatas() {
    const h = hoje();
    const atual = form.querySelector('input[name="data"]:checked')?.value ?? somarDias(h, 1);
    const fichas = Array.from({ length: 6 }, (_, i) => somarDias(h, i)).map((iso) => {
      const { relativo, ddmm, especial } = descreverData(iso, h);
      const detalhe = especial ? `${ddmm} · ${APELIDOS[especial]}` : ddmm;
      return `<label class="ficha"><input type="radio" name="data" value="${iso}"><span><b>${relativo}</b><small>${detalhe}</small></span></label>`;
    });
    fichas.push('<label class="ficha"><input type="radio" name="data" value="outra"><span><b>Outro</b><small>dia</small></span></label>');
    datas.innerHTML = fichas.join('');
    const marcar = datas.querySelector(`input[value="${atual}"]`) ?? datas.querySelectorAll('input')[1];
    marcar.checked = true;
    outraData.min = h;
    outraData.hidden = marcar.value !== 'outra';
  }

  /* ---------- formulário ---------- */
  function detalhes() {
    const f = new FormData(form);
    const texto = (c) => String(f.get(c) ?? '').trim();
    const data = texto('data');
    return {
      nome: texto('nome'),
      data: data === 'outra' ? outraData.value : data,
      periodo: texto('periodo'),
      modo: texto('modo'),
      endereco: texto('endereco'),
      bairro: texto('bairro'),
      pagamento: texto('pagamento'),
      troco: texto('troco'),
      obs: texto('obs'),
    };
  }

  function problemas(d) {
    const erros = [];
    if (!d.data || d.data < hoje()) erros.push('data');
    if (d.modo === 'entrega' && !d.endereco) erros.push('endereco');
    if (!d.nome) erros.push('nome');
    return erros;
  }

  function marcarErros(erros) {
    for (const campo of ['nome', 'endereco']) {
      const tem = erros.includes(campo);
      form.elements.namedItem(campo)?.setAttribute('aria-invalid', String(tem));
      $(`[data-erro="${campo}"]`).hidden = !tem;
    }
    outraData.setAttribute('aria-invalid', String(erros.includes('data')));
  }

  function atualizarLink() {
    const d = detalhes();
    const texto = cesta.contagem() && d.data ? montarMensagem({ loja, itens: cesta.itens, porId, detalhes: d }) : '';
    enviar.href = linkWhatsApp(loja.whatsapp, texto);
  }

  function ajustarCampos() {
    const d = detalhes();
    $('[data-entrega]').hidden = d.modo !== 'entrega';
    $('[data-troco]').hidden = d.pagamento !== 'Dinheiro';
    $('[data-obs-taxa]').hidden = d.modo !== 'entrega';
    outraData.hidden = form.querySelector('input[name="data"]:checked')?.value !== 'outra';
  }

  function lembrar() {
    const d = detalhes();
    armazem.gravar(CHAVES.cliente, Object.fromEntries(LEMBRAR.map((c) => [c, d[c]])));
  }

  function restaurar() {
    const salvo = armazem.ler(CHAVES.cliente) ?? {};
    for (const campo of LEMBRAR) {
      if (!salvo[campo]) continue;
      const controle = form.elements.namedItem(campo);
      if (!controle) continue;
      if (controle instanceof RadioNodeList) {
        const opcao = [...controle].find((r) => r.value === salvo[campo]);
        if (opcao) opcao.checked = true;
      } else {
        controle.value = salvo[campo];
      }
    }
  }

  /* ---------- telas ---------- */
  function mostrar(nova) {
    vista = nova;
    const temItens = cesta.contagem() > 0;
    enviado.hidden = vista !== 'enviado';
    vazia.hidden = vista === 'enviado' || temItens;
    form.hidden = vista === 'enviado' || !temItens;
    rodape.hidden = form.hidden;
  }

  function pintar() {
    pintarItens();
    $('[data-total]').textContent = dinheiro(cesta.total());
    ajustarCampos();
    mostrar(vista);
    atualizarLink();
  }

  /* ---------- último pedido ---------- */
  const ultimoPedido = () => sanear(armazem.ler(CHAVES.ultimo)?.itens, porId);

  function atualizarRepetir() {
    const existe = ultimoPedido().length > 0;
    document.querySelectorAll('[data-repetir]').forEach((b) => (b.hidden = !existe));
  }

  function repetir() {
    const itens = ultimoPedido();
    if (!itens.length) return;
    cesta.substituir(itens);
    anunciar('Último pedido colocado na cesta.');
    abrir();
  }

  /* ---------- abrir e fechar ---------- */
  function abrir() {
    vista = 'pedido';
    montarDatas();
    pintar();
    if (dialogo.open) return;
    dialogo.showModal();
    $('[data-corpo]').scrollTop = 0;
    $('h2').focus({ preventScroll: true });
    history.pushState({ comanda: true }, '');
  }

  function fechar(depois) {
    aoFechar = depois ?? null;
    if (dialogo.open) dialogo.close();
  }

  const rodarDepois = () => {
    const fn = aoFechar;
    aoFechar = null;
    fn?.();
  };

  dialogo.addEventListener('close', () => {
    // tira a entrada do histórico criada ao abrir
    if (history.state?.comanda) {
      addEventListener('popstate', () => setTimeout(rodarDepois), { once: true });
      history.back();
    } else rodarDepois();
  });
  // botão "voltar" do celular fecha a comanda em vez de sair do site
  addEventListener('popstate', () => dialogo.open && dialogo.close());
  dialogo.addEventListener('click', (e) => e.target === dialogo && fechar());

  // arrastar o topo para baixo fecha
  const topo = $('[data-puxar]');
  let inicioY = null;
  let puxado = 0;
  topo.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || matchMedia('(min-width: 900px)').matches) return;
    inicioY = e.clientY;
    topo.setPointerCapture(e.pointerId);
    dialogo.style.transition = 'none';
  });
  topo.addEventListener('pointermove', (e) => {
    if (inicioY === null) return;
    puxado = Math.max(0, e.clientY - inicioY);
    dialogo.style.translate = `0 ${puxado}px`;
  });
  const soltar = () => {
    if (inicioY === null) return;
    inicioY = null;
    dialogo.style.transition = '';
    dialogo.style.translate = '';
    if (puxado > 110) fechar();
    puxado = 0;
  };
  topo.addEventListener('pointerup', soltar);
  topo.addEventListener('pointercancel', soltar);
  // sem isto, um arrasto rápido vira "rolagem por inércia" e o próximo toque na cesta se perde
  topo.addEventListener('touchmove', (e) => inicioY !== null && e.preventDefault(), { passive: false });

  /* ---------- eventos ---------- */
  dialogo.addEventListener('click', (e) => {
    const alvo = e.target.closest('button');
    if (!alvo) return;
    if (alvo.dataset.mais) cesta.adicionar(alvo.dataset.mais, 1);
    else if (alvo.dataset.menos) cesta.adicionar(alvo.dataset.menos, -1);
    else if (alvo.hasAttribute('data-fechar')) fechar();
    else if (alvo.hasAttribute('data-ver-vitrine')) fechar(() => document.getElementById('vitrine').scrollIntoView());
    else if (alvo.hasAttribute('data-voltar')) {
      vista = 'pedido';
      pintar();
    } else if (alvo.hasAttribute('data-esvaziar')) {
      cesta.limpar();
      form.elements.namedItem('obs').value = '';
      fechar();
      anunciar('Cesta esvaziada. Até a próxima!');
    }
  });

  form.addEventListener('change', (e) => {
    if (e.target.dataset.fatiar) {
      cesta.fatiar(e.target.dataset.fatiar, e.target.checked);
      return;
    }
    ajustarCampos();
    if (e.target.name === 'data' && e.target.value === 'outra') outraData.focus();
    atualizarLink();
    lembrar();
  });
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') {
      e.target.setAttribute('aria-invalid', 'false');
      const aviso = $(`[data-erro="${e.target.name}"]`);
      if (aviso) aviso.hidden = true;
    }
    atualizarLink();
    lembrar();
  });
  // "OK"/Enter no teclado só fecha o teclado; o envio é sempre pelo botão verde
  form.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('input:not([type="radio"], [type="checkbox"])')) return;
    e.preventDefault();
    e.target.blur();
  });

  enviar.addEventListener('click', (e) => {
    atualizarLink();
    const erros = problemas(detalhes());
    marcarErros(erros);
    if (erros.length) {
      e.preventDefault();
      const campo = erros[0] === 'data' ? outraData : form.elements.namedItem(erros[0]);
      if (campo === outraData) {
        datas.querySelector('input[value="outra"]').checked = true;
        outraData.hidden = false;
      }
      campo.focus({ preventScroll: true });
      campo.scrollIntoView({ block: 'center' });
      anunciar('Falta preencher uma informação para enviar o pedido.');
      return;
    }
    armazem.gravar(CHAVES.ultimo, { itens: cesta.itens, quando: Date.now() });
    $('[data-reenviar]').href = enviar.href;
    setTimeout(() => {
      mostrar('enviado');
      atualizarRepetir();
      $('[data-corpo]').scrollTop = 0;
    }, 350);
  });

  document.querySelector('[data-abrir-comanda]').addEventListener('click', abrir);
  document.querySelectorAll('[data-repetir]').forEach((b) => b.addEventListener('click', repetir));
  cesta.assinar(() => dialogo.open && pintar());

  restaurar();
  atualizarRepetir();

  return { abrir, fechar, repetir };
}
