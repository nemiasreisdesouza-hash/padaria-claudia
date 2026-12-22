// Barra inferior: a cesta que vai enchendo e o pãozinho que voa até ela.
import { dinheiro, plural } from '../comum/formato.js';

export function iniciarDoca({ cesta }) {
  const botao = document.querySelector('[data-abrir-comanda]');
  const bola = botao.querySelector('.doca__bola');
  const qtd = botao.querySelector('[data-doca-qtd]');
  const total = botao.querySelector('[data-doca-total]');
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');

  function pintar() {
    const n = cesta.contagem();
    qtd.hidden = n === 0;
    qtd.textContent = n > 99 ? '99+' : String(n);
    total.textContent = n ? dinheiro(cesta.total()) : 'Sua cesta';
    for (let i = 1; i <= 4; i++) bola.classList.toggle(`tem-${i}`, n >= i);
    botao.setAttribute(
      'aria-label',
      n ? `Abrir comanda: ${plural(n, 'item', 'itens')}, ${dinheiro(cesta.total())}` : 'Abrir a cesta (vazia)',
    );
  }

  function pular() {
    bola.classList.remove('doca__bola--pulo');
    void bola.offsetWidth; // reinicia a animação
    bola.classList.add('doca__bola--pulo');
  }

  function voar(origem, imagem) {
    if (semMovimento.matches || !origem) return pular();
    const de = origem.getBoundingClientRect();
    const ate = bola.getBoundingClientRect();
    const pao = document.createElement('div');
    pao.className = 'voador';
    pao.setAttribute('aria-hidden', 'true');
    pao.style.backgroundImage = `url("${imagem}")`;
    document.body.append(pao);

    const x0 = de.left + de.width / 2 - 31;
    const y0 = de.top + de.height / 2 - 31;
    const x1 = ate.left + ate.width / 2 - 31;
    const y1 = ate.top + ate.height / 2 - 31;
    const alto = Math.max(8, Math.min(y0, y1) - 110);
    const voo = pao.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(1) rotate(0deg)` },
        { transform: `translate(${(x0 + x1) / 2}px, ${alto}px) scale(1.12) rotate(-18deg)`, offset: 0.45 },
        { transform: `translate(${x1}px, ${y1}px) scale(.35) rotate(28deg)` },
      ],
      { duration: 680, easing: 'cubic-bezier(.45,.05,.55,.95)' },
    );
    voo.finished.catch(() => {}).then(() => {
      pao.remove();
      pular();
    });
  }

  cesta.assinar(pintar);
  pintar();
  return { voar, pular };
}
