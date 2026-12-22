// Saudação pela hora, aviso de data especial e navegação por seções.
import { saudacao } from '../comum/formato.js';
import { CHAVES } from './armazem.js';

export function iniciarAbertura({ armazem }) {
  document.querySelector('[data-saudacao]').textContent = saudacao(new Date().getHours());

  // vapor do forno: depois do carregamento, para não disputar o processador
  const acender = () => setTimeout(() => document.querySelector('.forno')?.classList.add('forno--quente'), 1800);
  if (document.readyState === 'complete') acender();
  else addEventListener('load', acender, { once: true });

  const aviso = document.querySelector('[data-aviso]');
  aviso?.querySelector('[data-fechar-aviso]').addEventListener('click', () => {
    armazem.gravar(CHAVES.aviso, aviso.dataset.ate);
    aviso.hidden = true;
  });

  // Trilho: mostra o logo pequeno depois que o grande sai da tela
  const trilho = document.querySelector('[data-trilho]');
  const logo = document.querySelector('.abertura__logo');
  new IntersectionObserver(([e]) => trilho.classList.toggle('trilho--compacto', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(logo);

  // Trilho: destaca a seção que está na tela
  const rolagem = trilho.querySelector('.trilho__rolagem');
  const links = new Map([...rolagem.querySelectorAll('a')].map((a) => [a.hash.slice(1), a]));
  const visiveis = new Set();
  let atual = null;
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) e.isIntersecting ? visiveis.add(e.target.id) : visiveis.delete(e.target.id);
      const id = [...links.keys()].find((k) => visiveis.has(k)) ?? null;
      if (id === atual) return;
      atual = id;
      links.forEach((a, k) => (k === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      // voltou para o começo: o trilho também volta
      if (!id && document.getElementById('vitrine').getBoundingClientRect().top > 0) rolagem.scrollTo({ left: 0, behavior: 'smooth' });
      if (id) {
        const a = links.get(id);
        rolagem.scrollTo({ left: a.offsetLeft - rolagem.offsetLeft - (rolagem.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      }
    },
    { rootMargin: '-20% 0px -65% 0px' },
  );
  links.forEach((_, id) => observador.observe(document.getElementById(id)));
}
