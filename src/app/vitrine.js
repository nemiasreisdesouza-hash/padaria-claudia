// Botões "pôr na cesta" e contadores dos cartões da vitrine.
import { dinheiro, plural } from '../comum/formato.js';

export function iniciarVitrine({ cesta, porId, doca, anunciar }) {
  const vitrine = document.getElementById('vitrine');
  const cartoes = new Map([...vitrine.querySelectorAll('[data-produto]')].map((el) => [el.dataset.produto, el]));

  function pintar(id) {
    const cartao = cartoes.get(id);
    const qtd = cesta.quantidade(id);
    const por = cartao.querySelector('[data-adicionar]');
    const contador = cartao.querySelector('.contador');
    const foco = document.activeElement;
    cartao.classList.toggle('pao--na-cesta', qtd > 0);
    por.hidden = qtd > 0;
    contador.hidden = qtd === 0;
    contador.querySelector('output').textContent = String(qtd);
    // quem usa teclado não perde o foco quando o botão vira contador (e vice-versa)
    if (foco === por && por.hidden) contador.querySelector('[data-mais]').focus({ preventScroll: true });
    else if (contador.hidden && contador.contains(foco)) por.focus({ preventScroll: true });
  }

  const pintarTudo = () => cartoes.forEach((_, id) => pintar(id));

  vitrine.addEventListener('click', (e) => {
    const alvo = e.target.closest('button');
    if (!alvo) return;
    const { adicionar, mais, menos } = alvo.dataset;
    const id = adicionar ?? mais ?? menos;
    if (!porId.has(id)) return;
    const { nome } = porId.get(id);

    if (menos) {
      cesta.adicionar(id, -1);
    } else {
      cesta.adicionar(id, 1);
      const img = cartoes.get(id).querySelector('img');
      doca.voar(img, img.currentSrc || img.src);
      navigator.vibrate?.(12);
    }
    const n = cesta.contagem();
    anunciar(
      `${menos ? 'Tirado' : 'Na cesta'}: ${nome}. ${n ? `${plural(n, 'item', 'itens')}, ${dinheiro(cesta.total())}.` : 'Cesta vazia.'}`,
    );
  });

  cesta.assinar(pintarTudo);
  pintarTudo();
}
