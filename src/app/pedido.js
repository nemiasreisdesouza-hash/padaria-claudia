// Monta a mensagem que chega no WhatsApp da Claudia.
import { dinheiro, paraCentavos, rotuloData } from '../comum/formato.js';

export function detalharItens(itens, porId) {
  return itens
    .filter((i) => porId.has(i.id))
    .map((i) => {
      const produto = porId.get(i.id);
      return { ...i, produto, subtotal: paraCentavos(produto.preco) * i.qtd };
    });
}

export const totalDe = (itens, porId) => detalharItens(itens, porId).reduce((s, i) => s + i.subtotal, 0);

const linha = (texto = '') => String(texto).replace(/\s+/g, ' ').trim();

function valorDoTroco(texto) {
  const limpo = linha(texto).replace(/^r\$\s*/i, '');
  if (!limpo) return '';
  const numero = Number(limpo.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(numero) && numero > 0 ? dinheiro(paraCentavos(numero)) : limpo;
}

export function montarMensagem({ loja, itens, porId, detalhes }) {
  const { nome, data, periodo, modo, endereco, bairro, pagamento, troco, obs } = detalhes;
  const linhas = ['*Pedido pelo site* 🥖', 'Olá, Claudia! Quero encomendar:', ''];

  for (const { qtd, fatiado, produto, subtotal } of detalharItens(itens, porId)) {
    const unidade = produto.unidade === 'unidade' ? '' : ` (${produto.unidade})`;
    const corte = fatiado ? ' — _fatiado_' : '';
    linhas.push(`• ${qtd}x ${produto.nome}${unidade}${corte} — ${dinheiro(subtotal)}`);
  }

  linhas.push('', `*Total dos pães:* ${dinheiro(totalDe(itens, porId))}`);
  if (modo === 'entrega') linhas.push(`_Taxa de entrega: ${loja.taxaEntrega}_`);
  linhas.push('');
  linhas.push(`📅 *Para:* ${rotuloData(data)}${periodo ? ` — ${periodo.toLowerCase()}` : ''}`);
  if (modo === 'entrega') {
    linhas.push(`🛵 *Entrega:* ${linha(endereco)}${linha(bairro) ? ` — ${linha(bairro)}` : ''}`);
  } else {
    linhas.push('🛍️ *Vou retirar*');
  }
  if (pagamento) {
    const paraTroco = pagamento === 'Dinheiro' ? valorDoTroco(troco) : '';
    linhas.push(`💳 *Pagamento:* ${pagamento}${paraTroco ? ` (troco para ${paraTroco})` : ''}`);
  }
  linhas.push(`🙂 *Nome:* ${linha(nome)}`);
  if (linha(obs)) linhas.push(`📝 *Recado:* ${linha(obs)}`);
  if (loja.demonstracao) linhas.push('', '_Site em demonstração: favor confirmar os valores._');

  return linhas.join('\n');
}

export function linkWhatsApp(numero, texto) {
  return `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
}
