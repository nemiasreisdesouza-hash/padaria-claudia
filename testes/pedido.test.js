import { test } from 'node:test';
import assert from 'node:assert/strict';
import { descreverData, dinheiro, rotuloData, saudacao, somarDias } from '../src/comum/formato.js';
import { linkWhatsApp, montarMensagem, totalDe } from '../src/app/pedido.js';
import { criarCesta, sanear } from '../src/app/cesta.js';
import { CHAVES } from '../src/app/armazem.js';
import { sugerirMesa } from '../src/app/sugestao.js';

// catálogo de teste (não muda quando a Claudia mudar preços)
const porId = new Map(
  [
    { id: 'pao', nome: 'Pão', preco: 14.5, unidade: 'unidade', fatiavel: true },
    { id: 'rosca', nome: 'Rosca', preco: 0.1, unidade: '6 unid.', fatiavel: false },
  ].map((p) => [p.id, p]),
);

const memoria = (inicial = {}) => {
  const dados = { ...inicial };
  return { dados, ler: (k) => dados[k] ?? null, gravar: (k, v) => (dados[k] = structuredClone(v)) };
};

test('formata reais no padrão brasileiro', () => {
  assert.equal(dinheiro(0), 'R$\u00a00,00');
  assert.equal(dinheiro(1450), 'R$\u00a014,50');
  assert.equal(dinheiro(123456789), 'R$\u00a01.234.567,89');
});

test('datas: sempre exatas, com feriados e virada de ano', () => {
  assert.equal(rotuloData('2026-12-23'), 'Qua 23/12');
  assert.equal(rotuloData('2026-12-24'), 'Qui 24/12 (véspera de Natal)');
  assert.equal(somarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(rotuloData('2027-01-01'), 'Sex 01/01 (Ano Novo)');
  // nos botões da comanda, "hoje" e "amanhã" continuam
  assert.equal(descreverData('2026-12-22', '2026-12-22').relativo, 'Hoje');
  assert.equal(descreverData('2026-12-23', '2026-12-22').relativo, 'Amanhã');
});

test('saudação muda com a hora', () => {
  assert.match(saudacao(8), /^Bom dia/);
  assert.match(saudacao(15), /^Boa tarde/);
  assert.match(saudacao(22), /^Boa noite/);
  assert.match(saudacao(2), /^Boa noite/);
});

test('soma em centavos, sem erro de ponto flutuante', () => {
  assert.equal(totalDe([{ id: 'rosca', qtd: 3 }, { id: 'pao', qtd: 2 }], porId), 2930);
});

test('mensagem do pedido com entrega, troco e fatiado', () => {
  const msg = montarMensagem({
    loja: { demonstracao: false, taxaEntrega: 'a combinar' },
    porId,
    itens: [{ id: 'pao', qtd: 2, fatiado: true }, { id: 'rosca', qtd: 1 }, { id: 'sumiu', qtd: 5 }],
    detalhes: {
      nome: '  Maria  ',
      data: '2026-12-23',
      periodo: 'Manhã',
      modo: 'entrega',
      endereco: 'Rua A,\n 10',
      bairro: 'Praia da Costa',
      pagamento: 'Dinheiro',
      troco: '100',
      obs: '',
    },
  });
  assert.match(msg, /• 2x Pão — _fatiado_ — R\$\u00a029,00/);
  assert.match(msg, /• 1x Rosca \(6 unid\.\) — R\$\u00a00,10/);
  assert.match(msg, /\*Total dos pães:\* R\$\u00a029,10/);
  assert.match(msg, /\*Para:\* Qua 23\/12 — manhã/);
  assert.match(msg, /Entrega:\* Rua A, 10 — Praia da Costa/);
  assert.match(msg, /Dinheiro \(troco para R\$\u00a0100,00\)/);
  assert.match(msg, /Nome:\* Maria$/m);
  assert.doesNotMatch(msg, /sumiu|Recado|demonstração/);
});

test('retirada não mostra taxa nem troco quando é Pix', () => {
  const msg = montarMensagem({
    loja: { demonstracao: true, taxaEntrega: 'a combinar' },
    porId,
    itens: [{ id: 'pao', qtd: 1 }],
    detalhes: { nome: 'João', data: '2026-12-22', modo: 'retirada', pagamento: 'Pix', troco: '50' },
  });
  assert.match(msg, /Vou retirar/);
  assert.doesNotMatch(msg, /Taxa|troco/);
  assert.match(msg, /demonstração/);
});

test('link do WhatsApp codifica a mensagem', () => {
  const url = new URL(linkWhatsApp('5527988953205', 'Olá & até já #1'));
  assert.equal(url.host, 'wa.me');
  assert.equal(url.pathname, '/5527988953205');
  assert.equal(url.searchParams.get('text'), 'Olá & até já #1');
});

test('cesta: soma, limite, remoção e persistência no aparelho', () => {
  const armazem = memoria();
  const cesta = criarCesta(porId, armazem);
  let avisos = 0;
  cesta.assinar(() => avisos++);
  cesta.adicionar('pao');
  cesta.adicionar('pao', 2);
  cesta.adicionar('rosca', 500);
  cesta.adicionar('nao-existe');
  assert.equal(cesta.quantidade('pao'), 3);
  assert.equal(cesta.quantidade('rosca'), 99);
  cesta.fatiar('pao', true);
  cesta.fatiar('rosca', true); // não é fatiável
  cesta.adicionar('rosca', -200);
  assert.deepEqual(cesta.itens, [{ id: 'pao', qtd: 3, fatiado: true }]);
  assert.deepEqual(armazem.dados[CHAVES.cesta], cesta.itens);
  assert.equal(avisos, 5);
  assert.equal(criarCesta(porId, armazem).contagem(), 3);
});

test('dados salvos inválidos são descartados', () => {
  assert.deepEqual(sanear('lixo', porId), []);
  assert.deepEqual(
    sanear([{ id: 'x', qtd: 1 }, { id: 'pao', qtd: -1 }, { id: 'rosca', qtd: '2', fatiado: true }, null], porId),
    [{ id: 'rosca', qtd: 2, fatiado: false }],
  );
});

test('sugestão de mesa arredonda para cima e ignora produto removido', () => {
  const momento = { itens: [{ id: 'pao', cada: 6 }, { id: 'rosca', cada: 4 }, { id: 'sumiu', cada: 1 }] };
  assert.deepEqual(sugerirMesa(momento, 1, porId), [{ id: 'pao', qtd: 1 }, { id: 'rosca', qtd: 1 }]);
  assert.deepEqual(sugerirMesa(momento, 13, porId), [{ id: 'pao', qtd: 3 }, { id: 'rosca', qtd: 4 }]);
});
