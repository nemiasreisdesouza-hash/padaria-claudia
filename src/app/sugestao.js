// "Monte sua mesa": quanto pão pedir para N pessoas.
export function sugerirMesa(momento, pessoas, porId) {
  return momento.itens
    .filter(({ id }) => porId.has(id))
    .map(({ id, cada }) => ({ id, qtd: Math.min(99, Math.max(1, Math.ceil(pessoas / cada))) }));
}
