// Funções puras de formatação (usadas no build e no navegador).

export const paraCentavos = (reais) => Math.round(Number(reais) * 100);

export function dinheiro(centavos) {
  const [inteiro, decimal] = (Math.abs(centavos) / 100).toFixed(2).split('.');
  const milhar = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${centavos < 0 ? '-' : ''}R$\u00a0${milhar},${decimal}`;
}

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const ESPECIAIS = {
  '12-24': 'véspera de Natal',
  '12-25': 'Natal',
  '12-31': 'véspera de Ano Novo',
  '01-01': 'Ano Novo',
};

export function isoLocal(data) {
  const m = String(data.getMonth() + 1).padStart(2, '0');
  const d = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${m}-${d}`;
}

export function dataDeIso(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
}

export function somarDias(iso, dias) {
  const data = dataDeIso(iso);
  data.setDate(data.getDate() + dias);
  return isoLocal(data);
}

export function descreverData(iso, hojeIso) {
  const dia = DIAS[dataDeIso(iso).getDay()];
  const ddmm = `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  let relativo = dia.charAt(0).toUpperCase() + dia.slice(1);
  if (iso === hojeIso) relativo = 'Hoje';
  else if (iso === somarDias(hojeIso, 1)) relativo = 'Amanhã';
  return { relativo, dia, ddmm, especial: ESPECIAIS[iso.slice(5)] ?? '' };
}

/**
 * Data da mensagem do pedido: "Qua 23/12" · "Qui 24/12 (véspera de Natal)".
 * Sempre exata, sem "hoje/amanhã": a Claudia pode ler o pedido no dia seguinte.
 */
export function rotuloData(iso) {
  const { dia, ddmm, especial } = descreverData(iso, iso);
  const base = `${dia.charAt(0).toUpperCase()}${dia.slice(1)} ${ddmm}`;
  return especial ? `${base} (${especial})` : base;
}

export function saudacao(hora) {
  if (hora >= 5 && hora < 12) return 'Bom dia! Pão quentinho pro café?';
  if (hora >= 12 && hora < 18) return 'Boa tarde! Já pensou no café da tarde?';
  return 'Boa noite! Garanta o pão de amanhã.';
}
