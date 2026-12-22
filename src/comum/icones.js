// Ícones desenhados para o site (traço arredondado, 24×24).
const TRACOS = {
  cesta: '<path d="M3 10h18l-1.7 8.3a2.1 2.1 0 0 1-2 1.7H6.7a2.1 2.1 0 0 1-2-1.7Z"/><path d="m7.5 10 3.3-6M16.5 10l-3.3-6"/><path d="M8.5 13.5v3M12 13.5v3M15.5 13.5v3"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  menos: '<path d="M5 12h14"/>',
  fechar: '<path d="m6 6 12 12M18 6 6 18"/>',
  tesoura: '<circle cx="6" cy="6.5" r="2.7"/><circle cx="6" cy="17.5" r="2.7"/><path d="M8.3 8 20 17M8.3 16 20 7"/>',
  repetir: '<path d="m17 3 3 3-3 3"/><path d="M20 6H9a5 5 0 0 0-5 5v1"/><path d="m7 21-3-3 3-3"/><path d="M4 18h11a5 5 0 0 0 5-5v-1"/>',
  seta: '<path d="M12 4v15M6.5 13.5 12 19l5.5-5.5"/>',
  vitrine: '<path d="M3.5 9 5 4h14l1.5 5"/><path d="M3.5 9a2.8 2.8 0 0 0 5.7 0 2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.7 0"/><path d="M5 12v8h14v-8"/><path d="M9.5 20v-4.5h5V20"/>',
  zap: '<path d="M3.5 20.5 4.9 16A8.6 8.6 0 1 1 8 19.1Z"/><path d="M9 8.3c-.3 3.7 3 7 6.7 6.7l.6-1.7-2.2-1.1-.9 1c-1.4-.6-2.3-1.6-2.9-3l1-.9-1-2.1Z"/>',
  sol: '<path d="M12 4v3M5.3 7.8l2.1 2.1M18.7 7.8l-2.1 2.1M3 17h18M7 17a5 5 0 0 1 10 0M7 20.5h10"/>',
  xicara: '<path d="M4 10h12v4a6 6 0 0 1-12 0Z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5h-1.8"/><path d="M8 3c-1 1.3 1 2.4 0 4M12 3c-1 1.3 1 2.4 0 4"/>',
  festa: '<path d="M3.5 20.5h17M5 20.5V14a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6.5"/><path d="M5 15.3c1.5 1.6 3 1.6 4.7 0 1.5 1.6 3.1 1.6 4.6 0 1.7 1.6 3.2 1.6 4.7 0"/><path d="M12 9v3M12 3.5c1.3 1.5 1.3 2.8 0 3.4-1.3-.6-1.3-1.9 0-3.4Z"/>',
  sacola: '<path d="M6 8h12l1 12.5H5Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
  moto: '<circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M5.5 17h6l3-6h2.2l1.8 6M14.5 11 13 8h-2.5M5.5 11.5h6"/>',
  certo: '<path d="M4.5 12.5 9.5 17.5 19.5 7"/>',
};

export function icone(nome, classe = '') {
  const tracos = TRACOS[nome];
  if (!tracos) throw new Error(`Ícone desconhecido: ${nome}`);
  return `<svg class="ico${classe ? ` ${classe}` : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${tracos}</svg>`;
}
