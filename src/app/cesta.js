// Estado da cesta do cliente, salvo no aparelho.
import { CHAVES, criarArmazem } from './armazem.js';
import { totalDe } from './pedido.js';

export const MAXIMO = 99;
const limitar = (q) => Math.min(MAXIMO, Math.max(0, Math.floor(Number(q) || 0)));

/** Remove produtos que não existem mais e quantidades inválidas. */
export function sanear(lista, porId) {
  if (!Array.isArray(lista)) return [];
  const juntos = new Map();
  for (const item of lista) {
    const produto = porId.get(item?.id);
    const qtd = limitar(item?.qtd);
    if (!produto || qtd === 0) continue;
    const anterior = juntos.get(item.id);
    juntos.set(item.id, {
      id: item.id,
      qtd: limitar((anterior?.qtd ?? 0) + qtd),
      fatiado: Boolean(produto.fatiavel && (item.fatiado || anterior?.fatiado)),
    });
  }
  return [...juntos.values()];
}

export function criarCesta(porId, armazem = criarArmazem()) {
  const ouvintes = new Set();
  let itens = sanear(armazem.ler(CHAVES.cesta), porId);

  const achar = (id) => itens.find((i) => i.id === id);
  const emitir = (mudanca) => {
    armazem.gravar(CHAVES.cesta, itens);
    for (const fn of ouvintes) fn(mudanca);
  };

  const cesta = {
    get itens() {
      return itens.map((i) => ({ ...i }));
    },
    quantidade: (id) => achar(id)?.qtd ?? 0,
    contagem: () => itens.reduce((s, i) => s + i.qtd, 0),
    total: () => totalDe(itens, porId),
    definir(id, qtd) {
      if (!porId.has(id)) return;
      const antes = cesta.quantidade(id);
      const depois = limitar(qtd);
      if (antes === depois) return;
      const item = achar(id);
      if (depois === 0) itens = itens.filter((i) => i.id !== id);
      else if (item) item.qtd = depois;
      else itens.push({ id, qtd: depois, fatiado: false });
      emitir({ id, antes, depois });
    },
    adicionar(id, qtd = 1) {
      cesta.definir(id, cesta.quantidade(id) + qtd);
    },
    fatiar(id, sim) {
      const item = achar(id);
      if (!item || !porId.get(id).fatiavel) return;
      item.fatiado = Boolean(sim);
      emitir({ id, antes: item.qtd, depois: item.qtd });
    },
    substituir(lista) {
      itens = sanear(lista, porId);
      emitir({});
    },
    limpar() {
      itens = [];
      emitir({});
    },
    assinar(fn) {
      ouvintes.add(fn);
      return () => ouvintes.delete(fn);
    },
  };
  return cesta;
}
