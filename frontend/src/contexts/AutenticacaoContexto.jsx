import { createContext, useContext, useEffect, useState } from 'react';
import { api, aoExpirarSessao } from '../services/api';
import { limparSessao, lerSessao, salvarSessao } from '../utils/sessao';

const AutenticacaoContexto = createContext(null);

export function AutenticacaoProvider({ children }) {
  const [sessao, setSessao] = useState(() => lerSessao());

  // se a api responder 401 em qualquer tela, volta para o login
  useEffect(() => {
    aoExpirarSessao(() => setSessao(null));
  }, []);

  async function entrar(login, senha) {
    const resposta = await api.login(login, senha);
    const nova = { token: resposta.token, usuario: resposta.usuario };
    salvarSessao(nova);
    setSessao(nova);
    return resposta.usuario;
  }

  async function sair() {
    try {
      await api.logout();
    } catch {
      // se o token já não valia, tudo bem
    }
    limparSessao();
    setSessao(null);
  }

  return (
    <AutenticacaoContexto.Provider value={{ usuario: sessao?.usuario || null, entrar, sair }}>
      {children}
    </AutenticacaoContexto.Provider>
  );
}

export function useAutenticacao() {
  return useContext(AutenticacaoContexto);
}
