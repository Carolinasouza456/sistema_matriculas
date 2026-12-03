import { useState } from 'react';
import { api } from '../../services/api';
import { useCarregar } from '../../hooks/useCarregar';
import { useAvisos } from '../../contexts/AvisosContexto';
import Alerta from '../../components/Alerta';
import CabecalhoPagina from '../../components/CabecalhoPagina';
import Campo from '../../components/Campo';
import Carregando from '../../components/Carregando';
import ConfirmarExclusao from '../../components/ConfirmarExclusao';
import EstadoVazio from '../../components/EstadoVazio';
import Icone from '../../components/Icone';
import ModalFormulario from '../../components/ModalFormulario';
import { plural } from '../../utils/formatar';

function FormularioAluno({ inicial, cursos, aoSalvar, aoFechar }) {
  const edicao = Boolean(inicial.id);
  const [nome, setNome] = useState(inicial.nome || '');
  const [login, setLogin] = useState(inicial.login || '');
  const [senha, setSenha] = useState('');
  const [numeroMatricula, setNumeroMatricula] = useState(inicial.numeroMatricula || '');
  const [cursoId, setCursoId] = useState(inicial.cursoId || '');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setSalvando(true);
    const dados = { nome: nome.trim(), login: login.trim(), senha, numeroMatricula: numeroMatricula.trim(), cursoId };
    try {
      if (edicao) await api.alunos.editar(inicial.id, dados);
      else await api.alunos.criar(dados);
      aoSalvar(edicao ? 'Aluno atualizado.' : 'Aluno cadastrado.');
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <ModalFormulario titulo={edicao ? 'Editar aluno' : 'Novo aluno'} idFormulario="form-aluno" erro={erro} salvando={salvando} aoFechar={aoFechar} largo>
      <form id="form-aluno" className="formulario" onSubmit={enviar}>
        <div className="grade-campos">
          <div className="largura-total">
            <Campo id="aluno-nome" rotulo="Nome">
              <input id="aluno-nome" type="text" required maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} />
            </Campo>
          </div>
          <Campo id="aluno-numero" rotulo="Número de matrícula" dica="Único por aluno.">
            <input id="aluno-numero" type="text" required maxLength={20} value={numeroMatricula} onChange={(e) => setNumeroMatricula(e.target.value)} />
          </Campo>
          <Campo id="aluno-curso" rotulo="Curso">
            <select id="aluno-curso" required value={cursoId} onChange={(e) => setCursoId(e.target.value)}>
              <option value="">Escolha o curso</option>
              {cursos.map((curso) => (
                <option key={curso.id} value={curso.id}>
                  {curso.nome}
                </option>
              ))}
            </select>
          </Campo>
          <Campo id="aluno-login" rotulo="Login" dica="Usado para entrar no sistema. Deve ser único.">
            <input id="aluno-login" type="text" required autoCapitalize="none" maxLength={40} value={login} onChange={(e) => setLogin(e.target.value)} />
          </Campo>
          <Campo id="aluno-senha" rotulo={edicao ? 'Nova senha' : 'Senha'} dica={edicao ? 'Deixe em branco para manter a atual.' : 'De 6 a 72 caracteres.'}>
            <input
              id="aluno-senha"
              type="password"
              autoComplete="new-password"
              required={!edicao}
              minLength={edicao ? undefined : 6}
              maxLength={72}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </Campo>
        </div>
      </form>
    </ModalFormulario>
  );
}

export default function Alunos() {
  const { dados, carregando, erro, recarregar } = useCarregar(() => Promise.all([api.alunos.listar(), api.cursos.listar()]));
  const { avisar } = useAvisos();
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const [busca, setBusca] = useState('');

  const alunos = dados ? dados[0] : [];
  const cursos = dados ? dados[1] : [];
  const termo = busca.trim().toLowerCase();
  const filtrados = alunos
    .filter((aluno) => !termo || [aluno.nome, aluno.login, aluno.numeroMatricula].some((campo) => (campo || '').toLowerCase().includes(termo)))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Alunos" descricao="Cadastro dos alunos e do curso de cada um. O curso define quais currículos o aluno enxerga na matrícula.">
        <button type="button" className="botao botao-primario" onClick={() => setEditando({})}>
          <Icone nome="adicionar" tamanho={18} />
          Novo aluno
        </button>
      </CabecalhoPagina>

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      <div className="cartao">
        <div className="cartao-cabecalho">
          <div className="campo" style={{ flex: '1 1 16rem', maxWidth: '24rem' }}>
            <label htmlFor="busca-aluno" className="somente-leitor">
              Buscar aluno
            </label>
            <input id="busca-aluno" type="text" placeholder="Buscar por nome, matrícula ou login" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
          {dados && <span className="campo-dica">{plural(filtrados.length, 'aluno', 'alunos')}</span>}
        </div>
        {carregando ? (
          <Carregando />
        ) : filtrados.length === 0 ? (
          <EstadoVazio titulo={termo ? 'Nenhum aluno encontrado' : 'Nenhum aluno cadastrado'}>
            {termo ? 'Tente buscar por outro nome, matrícula ou login.' : 'Cadastre ao menos um curso e depois os alunos.'}
          </EstadoVazio>
        ) : (
          <table className="tabela tabela-pilha">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Matrícula</th>
                <th>Login</th>
                <th>Curso</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {filtrados.map((aluno) => (
                <tr key={aluno.id}>
                  <td data-rotulo="Nome" className="celula-principal">
                    {aluno.nome}
                  </td>
                  <td data-rotulo="Matrícula">
                    <span className="codigo">{aluno.numeroMatricula}</span>
                  </td>
                  <td data-rotulo="Login">
                    <span className="codigo">{aluno.login}</span>
                  </td>
                  <td data-rotulo="Curso">{aluno.curso}</td>
                  <td className="acoes">
                    <button type="button" className="botao-texto" onClick={() => setEditando(aluno)}>
                      Editar
                    </button>
                    <button type="button" className="botao-texto perigo" onClick={() => setExcluindo(aluno)}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editando && (
        <FormularioAluno
          inicial={editando}
          cursos={cursos}
          aoFechar={() => setEditando(null)}
          aoSalvar={(mensagem) => {
            setEditando(null);
            avisar(mensagem);
            recarregar();
          }}
        />
      )}
      {excluindo && (
        <ConfirmarExclusao
          titulo="Excluir aluno"
          mensagemSucesso="Aluno excluído."
          aoExcluir={() => api.alunos.excluir(excluindo.id)}
          aoConcluir={recarregar}
          aoFechar={() => setExcluindo(null)}
        >
          <p>
            Excluir <strong>{excluindo.nome}</strong>? Quem já tem matrículas registradas não pode ser excluído.
          </p>
        </ConfirmarExclusao>
      )}
    </div>
  );
}
