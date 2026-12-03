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

function FormularioProfessor({ inicial, aoSalvar, aoFechar }) {
  const edicao = Boolean(inicial.id);
  const [nome, setNome] = useState(inicial.nome || '');
  const [login, setLogin] = useState(inicial.login || '');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setSalvando(true);
    const dados = { nome: nome.trim(), login: login.trim(), senha };
    try {
      if (edicao) await api.professores.editar(inicial.id, dados);
      else await api.professores.criar(dados);
      aoSalvar(edicao ? 'Professor atualizado.' : 'Professor cadastrado.');
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <ModalFormulario titulo={edicao ? 'Editar professor' : 'Novo professor'} idFormulario="form-professor" erro={erro} salvando={salvando} aoFechar={aoFechar}>
      <form id="form-professor" className="formulario" onSubmit={enviar}>
        <Campo id="prof-nome" rotulo="Nome">
          <input id="prof-nome" type="text" required maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} />
        </Campo>
        <Campo id="prof-login" rotulo="Login" dica="Usado para entrar no sistema. Deve ser único.">
          <input id="prof-login" type="text" required autoCapitalize="none" maxLength={40} value={login} onChange={(e) => setLogin(e.target.value)} />
        </Campo>
        <Campo id="prof-senha" rotulo={edicao ? 'Nova senha' : 'Senha'} dica={edicao ? 'Deixe em branco para manter a senha atual.' : 'De 6 a 72 caracteres.'}>
          <input
            id="prof-senha"
            type="password"
            autoComplete="new-password"
            required={!edicao}
            minLength={edicao ? undefined : 6}
            maxLength={72}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </Campo>
      </form>
    </ModalFormulario>
  );
}

export default function Professores() {
  const { dados, carregando, erro, recarregar } = useCarregar(api.professores.listar);
  const { avisar } = useAvisos();
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  const lista = [...(dados || [])].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Professores" descricao="Cadastro dos professores. Cada um recebe um login para consultar os alunos das suas turmas.">
        <button type="button" className="botao botao-primario" onClick={() => setEditando({})}>
          <Icone nome="adicionar" tamanho={18} />
          Novo professor
        </button>
      </CabecalhoPagina>

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      <div className="cartao">
        {carregando ? (
          <Carregando />
        ) : lista.length === 0 ? (
          <EstadoVazio titulo="Nenhum professor cadastrado">Cadastre os professores antes de gerar o currículo do semestre.</EstadoVazio>
        ) : (
          <table className="tabela tabela-pilha">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Login</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {lista.map((professor) => (
                <tr key={professor.id}>
                  <td data-rotulo="Nome" className="celula-principal">
                    {professor.nome}
                  </td>
                  <td data-rotulo="Login">
                    <span className="codigo">{professor.login}</span>
                  </td>
                  <td className="acoes">
                    <button type="button" className="botao-texto" onClick={() => setEditando(professor)}>
                      Editar
                    </button>
                    <button type="button" className="botao-texto perigo" onClick={() => setExcluindo(professor)}>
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
        <FormularioProfessor
          inicial={editando}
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
          titulo="Excluir professor"
          mensagemSucesso="Professor excluído."
          aoExcluir={() => api.professores.excluir(excluindo.id)}
          aoConcluir={recarregar}
          aoFechar={() => setExcluindo(null)}
        >
          <p>
            Excluir <strong>{excluindo.nome}</strong>? Quem já está em algum currículo não pode ser excluído.
          </p>
        </ConfirmarExclusao>
      )}
    </div>
  );
}
