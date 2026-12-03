import { lerSessao, limparSessao } from '../utils/sessao';

const URL_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export class ErroApi extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.status = status;
  }
}

// o contexto de autenticação registra aqui o que fazer quando o token deixa de valer
let quandoSessaoExpirar = () => {};
export function aoExpirarSessao(funcao) {
  quandoSessaoExpirar = funcao;
}

// respostas 401 e 403 do spring security vêm sem corpo, então a tela precisa de um texto próprio
const MENSAGENS_PADRAO = {
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para fazer isso.',
  404: 'Registro não encontrado.',
  500: 'Erro no servidor. Tente de novo em instantes.',
};

async function requisitar(metodo, caminho, corpo) {
  const sessao = lerSessao();
  const cabecalhos = {};
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (sessao?.token) cabecalhos.Authorization = `Bearer ${sessao.token}`;

  let resposta;
  try {
    resposta = await fetch(URL_BASE + caminho, {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi('Não foi possível conectar ao servidor. Confira se o back-end está rodando.', 0);
  }

  let dados = null;
  if (resposta.status !== 204) {
    try {
      dados = await resposta.json();
    } catch {
      dados = null;
    }
  }

  if (!resposta.ok) {
    // no login, 401 só quer dizer senha errada
    if (resposta.status === 401 && caminho !== '/auth/login') {
      limparSessao();
      quandoSessaoExpirar();
    }
    const mensagem = dados?.mensagem || MENSAGENS_PADRAO[resposta.status] || 'Não foi possível concluir a operação.';
    throw new ErroApi(mensagem, resposta.status);
  }
  return dados;
}

function crud(base) {
  return {
    listar: () => requisitar('GET', base),
    criar: (dados) => requisitar('POST', base, dados),
    editar: (id, dados) => requisitar('PUT', `${base}/${id}`, dados),
    excluir: (id) => requisitar('DELETE', `${base}/${id}`),
  };
}

export const api = {
  login: (login, senha) => requisitar('POST', '/auth/login', { login, senha }),
  logout: () => requisitar('POST', '/auth/logout'),

  disciplinas: crud('/secretaria/disciplinas'),
  cursos: crud('/secretaria/cursos'),
  professores: crud('/secretaria/professores'),
  alunos: crud('/secretaria/alunos'),

  curriculos: {
    listar: () => requisitar('GET', '/secretaria/curriculos'),
    gerar: (dados) => requisitar('POST', '/secretaria/curriculos', dados),
    excluir: (id) => requisitar('DELETE', `/secretaria/curriculos/${id}`),
  },
  periodos: {
    listar: () => requisitar('GET', '/secretaria/periodos'),
    criar: (dados) => requisitar('POST', '/secretaria/periodos', dados),
    encerrar: (id) => requisitar('POST', `/secretaria/periodos/${id}/encerrar`),
  },
  cobrancas: {
    listar: () => requisitar('GET', '/secretaria/cobrancas'),
  },

  matricula: {
    painel: () => requisitar('GET', '/aluno/matricula'),
    matricular: (ofertaId, tipo) => requisitar('POST', '/aluno/matricula/itens', { ofertaId, tipo }),
    cancelar: (ofertaId) => requisitar('DELETE', `/aluno/matricula/itens/${ofertaId}`),
  },

  turmas: {
    listar: () => requisitar('GET', '/professor/turmas'),
    alunos: (ofertaId) => requisitar('GET', `/professor/turmas/${ofertaId}/alunos`),
  },
};
