// localStorage protegido (modo anônimo / armazenamento cheio não quebram o site).
export const CHAVES = {
  cesta: 'pcc:cesta:v1',
  cliente: 'pcc:cliente:v1',
  ultimo: 'pcc:ultimo:v1',
  aviso: 'pcc:aviso:v1',
};

export function criarArmazem(origem = () => globalThis.localStorage) {
  return {
    ler(chave) {
      try {
        return JSON.parse(origem().getItem(chave));
      } catch {
        return null;
      }
    },
    gravar(chave, valor) {
      try {
        origem().setItem(chave, JSON.stringify(valor));
      } catch {
        /* sem armazenamento: segue só na memória */
      }
    },
  };
}
