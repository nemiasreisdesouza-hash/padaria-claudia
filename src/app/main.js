// Ponto de entrada: liga a cesta às partes da página.
import { loja, produtos, momentos } from '../dados/cardapio.js';
import { criarArmazem } from './armazem.js';
import { criarCesta } from './cesta.js';
import { iniciarAbertura } from './abertura.js';
import { iniciarComanda } from './comanda.js';
import { iniciarDoca } from './doca.js';
import { iniciarMesa } from './mesa.js';
import { iniciarVitrine } from './vitrine.js';

const porId = new Map(produtos.map((p) => [p.id, p]));
const armazem = criarArmazem();
const cesta = criarCesta(porId, armazem);

const regiao = document.querySelector('[data-anuncio]');
let espera;
const anunciar = (texto) => {
  clearTimeout(espera);
  regiao.textContent = '';
  espera = setTimeout(() => (regiao.textContent = texto), 80);
};

const doca = iniciarDoca({ cesta });
iniciarVitrine({ cesta, porId, doca, anunciar });
iniciarMesa({ cesta, porId, momentos, doca, anunciar });
iniciarComanda({ loja, cesta, porId, armazem, anunciar });
iniciarAbertura({ armazem });
document.documentElement.classList.add('pronto');
