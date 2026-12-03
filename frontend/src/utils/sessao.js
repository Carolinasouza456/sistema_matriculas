// guarda o token e o usuário no navegador; se o armazenamento não existir, o app continua funcionando
const CHAVE = 'matriculas.sessao';

export function lerSessao() {
  try {
    const texto = localStorage.getItem(CHAVE);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

export function salvarSessao(sessao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sessao));
  } catch {
    // sem armazenamento, a sessão vale só até recarregar a página
  }
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // nada a limpar
  }
}
