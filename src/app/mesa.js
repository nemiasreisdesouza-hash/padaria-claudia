// "Monte sua mesa": sugere quantidades e coloca tudo na cesta com um toque.
import { dinheiro, paraCentavos } from '../comum/formato.js';
import { sugerirMesa } from './sugestao.js';
import { totalDe } from './pedido.js';

export function iniciarMesa({ cesta, porId, momentos, doca, anunciar }) {
  const raiz = document.querySelector('[data-mesa]');
  const saida = raiz.querySelector('[data-pessoas-total]');
  const lista = raiz.querySelector('[data-sugestao]');
  const botao = raiz.querySelector('[data-por-mesa]');
  const rotulo = botao.querySelector('span');
  const textoOriginal = rotulo.textContent;
  let pessoas = 4;
  let sugestao = [];
  let volta;

  const momentoAtual = () => {
    const marcado = raiz.querySelector('input[name="momento"]:checked')?.value;
    return momentos.find((m) => m.id === marcado) ?? momentos[0];
  };

  function linha({ id, qtd }) {
    const produto = porId.get(id);
    const li = document.createElement('li');
    const img = Object.assign(document.createElement('img'), { src: `img/${id}-mini.webp`, alt: '', width: 46, height: 46, loading: 'lazy' });
    const nome = document.createElement('span');
    const vezes = document.createElement('b');
    vezes.textContent = `${qtd}× `;
    const detalhe = document.createElement('small');
    detalhe.textContent = produto.unidade;
    nome.append(vezes, produto.nome, detalhe);
    const preco = document.createElement('em');
    preco.textContent = dinheiro(paraCentavos(produto.preco) * qtd);
    li.append(img, nome, preco);
    return li;
  }

  function pintar() {
    saida.textContent = String(pessoas);
    sugestao = sugerirMesa(momentoAtual(), pessoas, porId);
    lista.replaceChildren(...sugestao.map(linha));
    raiz.querySelector('[data-mesa-total]').textContent = dinheiro(totalDe(sugestao, porId));
  }

  raiz.addEventListener('click', (e) => {
    const passo = e.target.closest('[data-pessoas]');
    if (passo) {
      pessoas = Math.min(60, Math.max(1, pessoas + Number(passo.dataset.pessoas)));
      pintar();
    }
  });
  raiz.addEventListener('change', (e) => e.target.name === 'momento' && pintar());

  botao.addEventListener('click', () => {
    for (const { id, qtd } of sugestao) cesta.adicionar(id, qtd);
    const primeira = lista.querySelector('img');
    doca.voar(primeira, primeira?.currentSrc || primeira?.src);
    navigator.vibrate?.([12, 40, 12]);
    anunciar(`Sugestão para ${pessoas} pessoas colocada na cesta.`);
    rotulo.textContent = 'Pronto, está na cesta!';
    clearTimeout(volta);
    volta = setTimeout(() => (rotulo.textContent = textoOriginal), 1800);
  });

  pintar();
}
