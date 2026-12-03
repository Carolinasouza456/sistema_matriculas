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

function FormularioCurso({ inicial, disciplinas, aoSalvar, aoFechar }) {
  const edicao = Boolean(inicial.id);
  const [nome, setNome] = useState(inicial.nome || '');
  const [creditos, setCreditos] = useState(inicial.numeroCreditos ?? '');
  const [marcadas, setMarcadas] = useState(inicial.disciplinaIds || []);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  function alternar(id) {
    setMarcadas((atuais) => (atuais.includes(id) ? atuais.filter((outro) => outro !== id) : [...atuais, id]));
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    if (marcadas.length === 0) {
      setErro('Marque ao menos uma disciplina para o curso.');
      return;
    }
    setSalvando(true);
    const dados = { nome: nome.trim(), numeroCreditos: Number(creditos), disciplinaIds: marcadas };
    try {
      if (edicao) await api.cursos.editar(inicial.id, dados);
      else await api.cursos.criar(dados);
      aoSalvar(edicao ? 'Curso atualizado.' : 'Curso cadastrado.');
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <ModalFormulario titulo={edicao ? 'Editar curso' : 'Novo curso'} idFormulario="form-curso" erro={erro} salvando={salvando} aoFechar={aoFechar}>
      <form id="form-curso" className="formulario" onSubmit={enviar}>
        <div className="grade-campos">
          <Campo id="curso-nome" rotulo="Nome do curso">
            <input id="curso-nome" type="text" required maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} />
          </Campo>
          <Campo id="curso-creditos" rotulo="Número de créditos">
            <input id="curso-creditos" type="number" required min={1} max={1000} value={creditos} onChange={(e) => setCreditos(e.target.value)} />
          </Campo>
        </div>
        <div className="campo">
          <span className="campo-rotulo" id="curso-disciplinas-rotulo">
            Disciplinas do curso ({marcadas.length} marcadas)
          </span>
          {disciplinas.length === 0 ? (
            <Alerta tipo="aviso">Cadastre disciplinas antes de criar o curso.</Alerta>
          ) : (
            <div className="lista-marcas" role="group" aria-labelledby="curso-disciplinas-rotulo">
              {disciplinas.map((disciplina) => (
                <label key={disciplina.id} className="marca-linha">
                  <input type="checkbox" checked={marcadas.includes(disciplina.id)} onChange={() => alternar(disciplina.id)} />
                  <span>
                    <span className="codigo">{disciplina.codigo}</span> <small>{disciplina.nome}</small>
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      </form>
    </ModalFormulario>
  );
}

export default function Cursos() {
  const { dados, carregando, erro, recarregar } = useCarregar(() => Promise.all([api.cursos.listar(), api.disciplinas.listar()]));
  const { avisar } = useAvisos();
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  const cursos = dados ? dados[0] : [];
  const disciplinas = [...(dados ? dados[1] : [])].sort((a, b) => a.codigo.localeCompare(b.codigo));
  const porId = new Map(disciplinas.map((disciplina) => [disciplina.id, disciplina]));

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Cursos" descricao="Cada curso tem um nome, um número de créditos e várias disciplinas. O currículo de um semestre sai dessas disciplinas.">
        <button type="button" className="botao botao-primario" onClick={() => setEditando({})}>
          <Icone nome="adicionar" tamanho={18} />
          Novo curso
        </button>
      </CabecalhoPagina>

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      <div className="cartao">
        {carregando ? (
          <Carregando />
        ) : cursos.length === 0 ? (
          <EstadoVazio titulo="Nenhum curso cadastrado">Cadastre as disciplinas e depois o curso que as reúne.</EstadoVazio>
        ) : (
          <table className="tabela tabela-pilha">
            <thead>
              <tr>
                <th>Curso</th>
                <th>Créditos</th>
                <th>Disciplinas</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {cursos.map((curso) => (
                <tr key={curso.id}>
                  <td data-rotulo="Curso" className="celula-principal">
                    {curso.nome}
                  </td>
                  <td data-rotulo="Créditos">{curso.numeroCreditos}</td>
                  <td data-rotulo="Disciplinas">
                    <div className="chips" title={plural(curso.disciplinaIds.length, 'disciplina', 'disciplinas')}>
                      {curso.disciplinaIds.map((id) => (
                        <span key={id} className="chip codigo">
                          {porId.get(id)?.codigo || '?'}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="acoes">
                    <button type="button" className="botao-texto" onClick={() => setEditando(curso)}>
                      Editar
                    </button>
                    <button type="button" className="botao-texto perigo" onClick={() => setExcluindo(curso)}>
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
        <FormularioCurso
          inicial={editando}
          disciplinas={disciplinas}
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
          titulo="Excluir curso"
          mensagemSucesso="Curso excluído."
          aoExcluir={() => api.cursos.excluir(excluindo.id)}
          aoConcluir={recarregar}
          aoFechar={() => setExcluindo(null)}
        >
          <p>
            Excluir <strong>{excluindo.nome}</strong>? Cursos com alunos ou currículos não podem ser excluídos.
          </p>
        </ConfirmarExclusao>
      )}
    </div>
  );
}
