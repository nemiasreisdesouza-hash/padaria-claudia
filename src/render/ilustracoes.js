// Ilustrações SVG exclusivas, geradas no build (não pesam no JavaScript).

const n = (v) => Math.round(v * 10) / 10;

/** Boca do forno a lenha: arco de tijolos em volta da foto de destaque. */
export function arcoDeTijolos() {
  const cx = 200;
  const cy = 200;
  const r1 = 160;
  const r2 = 196;
  const cores = ['#a9552b', '#b8632f', '#9c4a25', '#b05a2c'];
  const ponto = (r, graus) => {
    const a = (graus * Math.PI) / 180;
    return `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  };

  const argamassa = `<path d="M${cx - r2} 480V${cy}A${r2} ${r2} 0 0 1 ${cx + r2} ${cy}V480H${cx + r1}V${cy}A${r1} ${r1} 0 0 0 ${cx - r1} ${cy}V480Z" fill="#e7c89a"/>`;

  const tijolos = [];
  const total = 13;
  const passo = 180 / total;
  for (let i = 0; i < total; i++) {
    const a0 = 180 + i * passo + 0.7;
    const a1 = 180 + (i + 1) * passo - 0.7;
    const chave = i === (total - 1) / 2;
    const fora = chave ? r2 + 8 : r2;
    const cor = chave ? '#d49a4e' : cores[i % cores.length];
    tijolos.push(
      `<path fill="${cor}" d="M${ponto(r1, a0)}L${ponto(fora, a0)}A${fora} ${fora} 0 0 1 ${ponto(fora, a1)}L${ponto(r1, a1)}A${r1} ${r1} 0 0 0 ${ponto(r1, a0)}Z"/>`,
    );
  }

  const altura = (480 - cy) / 8;
  for (let i = 0; i < 8; i++) {
    const y = n(cy + i * altura + 1.5);
    const h = n(altura - 3);
    tijolos.push(`<rect x="${cx - r2}" y="${y}" width="${r2 - r1}" height="${h}" rx="3" fill="${cores[(i + 1) % cores.length]}"/>`);
    tijolos.push(`<rect x="${cx + r1}" y="${y}" width="${r2 - r1}" height="${h}" rx="3" fill="${cores[(i + 3) % cores.length]}"/>`);
  }

  const soleira =
    '<rect x="0" y="477" width="400" height="21" rx="5" fill="#6e3b18"/>' +
    '<path d="M14 484c60-4 120 3 180 0s130-4 192 1M28 492c70 2 150-4 220 0s90 2 128-1" stroke="#8d5224" stroke-width="1.6" fill="none"/>';

  return `<svg class="forno__arco" viewBox="0 0 400 500" aria-hidden="true" focusable="false">${argamassa}${tijolos.join('')}${soleira}</svg>`;
}

/** Fios de vapor subindo do pão (só anima transform/opacity: leve no celular). */
export function vapor() {
  const fios = [
    'M20 96c-14-18 12-28 0-48S30 22 24 4',
    'M22 98c-12-18 12-28 0-50s10-26 4-44',
    'M20 94c-10-16 12-26 0-44s8-24 4-40',
  ];
  return fios
    .map(
      (d, i) =>
        `<svg class="vapor vapor--${i + 1}" viewBox="0 0 40 100" aria-hidden="true" focusable="false"><path d="${d}"/><path d="${d}"/></svg>`,
    )
    .join('');
}

/** Ramo de trigo — usado como ornamento ao lado dos títulos. */
export function ramoDeTrigo(classe = '') {
  const graos = [];
  for (let i = 0; i < 6; i++) {
    const y = 20 + i * 11;
    const x = 30 + i * 0.6;
    graos.push(`<ellipse cx="${n(x - 7)}" cy="${y + 2}" rx="4.6" ry="10" transform="rotate(-36 ${n(x - 7)} ${y + 2})"/>`);
    graos.push(`<ellipse cx="${n(x + 7)}" cy="${y + 2}" rx="4.6" ry="10" transform="rotate(36 ${n(x + 7)} ${y + 2})"/>`);
  }
  return `<svg class="trigo ${classe}" viewBox="0 0 60 130" aria-hidden="true" focusable="false">
    <path class="trigo__haste" d="M28 128c2-30 2-70 2-120"/>
    <path class="trigo__haste" d="M30 112c-8-10-18-16-24-18M31 100c8-9 16-13 23-14"/>
    <g>${graos.join('')}<ellipse cx="30" cy="10" rx="4.2" ry="10"/></g>
  </svg>`;
}

/**
 * Cesta da barra inferior. Cada pão (.pao-1 … .pao-4) aparece conforme
 * a cesta do cliente vai enchendo.
 */
export function cestaDaDoca() {
  return `<svg class="cestinha" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M15 35C15 6 49 6 49 35" fill="none" stroke="#7a451c" stroke-width="4.5" stroke-linecap="round"/>
    <g class="cestinha__pao pao-1">
      <rect x="9" y="21" width="32" height="10.5" rx="5.2" transform="rotate(-38 25 26)" fill="#d18a3b"/>
      <path d="m17 29 3 4M22 25l3 4M27 21l3 4" transform="rotate(-6 25 26)" stroke="#f3cf8e" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g class="cestinha__pao pao-2">
      <ellipse cx="42" cy="29" rx="11.5" ry="9.5" fill="#b86a27"/>
      <path d="M37 24c3 2 7 2 10 0M36 29c4 2 9 2 12 0" stroke="#f0c27c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </g>
    <g class="cestinha__pao pao-3">
      <circle cx="30" cy="27" r="7" fill="none" stroke="#e2a452" stroke-width="5.6"/>
      <path d="M25 23h.1M31 20h.1M36 26h.1M27 33h.1" stroke="#fff6df" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g class="cestinha__pao pao-4">
      <circle cx="36" cy="33" r="7" fill="#ecb96c"/>
      <path d="M33 30c2 1 4 1 6 0" stroke="#fdebc6" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M8 35h48l-5.4 19a4 4 0 0 1-3.9 3H17.3a4 4 0 0 1-3.9-3Z" fill="#a5662e"/>
    <path d="M17 40v15M25 40v16M33 40v16M41 40v16M49 40v14" stroke="#c78b4c" stroke-width="3" stroke-linecap="round"/>
    <path d="M11 45h42M13.5 51h37" stroke="#7a451c" stroke-width="2.2" stroke-dasharray="5 3"/>
    <rect x="5" y="32" width="54" height="7.5" rx="3.75" fill="#7a451c"/>
    <path d="M10 35.75h44" stroke="#b9793b" stroke-width="1.6" stroke-dasharray="3 3"/>
  </svg>`;
}
