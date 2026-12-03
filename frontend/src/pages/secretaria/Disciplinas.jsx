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

function FormularioDisciplina({ inicial, aoSalvar, aoFechar }) {
  const [codigo, setCodigo] = useState(inicial.codigo || '');
  const [nome, setNome] = useState(inicial.nome || '');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setSalvando(true);
    const dados = { codigo: codigo.trim().toUpperCase(), nome: nome.trim() };
    try {
      if (inicial.id) await api.disciplinas.editar(inicial.id, dados);
      else await api.disciplinas.criar(dados);
      aoSalvar(inicial.id ? 'Disciplina atualizada.' : 'Disciplina cadastrada.');
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <ModalFormulario titulo={inicial.id ? 'Editar disciplina' : 'Nova disciplina'} idFormulario="form-disciplina" erro={erro} salvando={salvando} aoFechar={aoFechar}>
      <form id="form-disciplina" className="formulario" onSubmit={enviar}>
        <Campo id="disc-codigo" rotulo="Código" dica="Exemplo: ES101. Cada código é único.">
          <input id="disc-codigo" type="text" required maxLength={20} value={codigo} onChange={(e) => setCodigo(e.target.value)} />
        </Campo>
        <Campo id="disc-nome" rotulo="Nome">
          <input id="disc-nome" type="text" required maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} />
        </Campo>
      </form>
    </ModalFormulario>
  );
}

export default function Disciplinas() {
  const { dados, carregando, erro, recarregar } = useCarregar(api.disciplinas.listar);
  const { avisar } = useAvisos();
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  const lista = [...(dados || [])].sort((a, b) => a.codigo.localeCompare(b.codigo));

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Disciplinas" descricao="Catálogo de disciplinas. Depois de cadastradas, elas entram nos cursos e nos currículos de cada semestre.">
        <button type="button" className="botao botao-primario" onClick={() => setEditando({})}>
          <Icone nome="adicionar" tamanho={18} />
          Nova disciplina
        </button>
      </CabecalhoPagina>

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      <div className="cartao">
        {carregando ? (
          <Carregando />
        ) : lista.length === 0 ? (
          <EstadoVazio titulo="Nenhuma disciplina cadastrada">Use o botão acima para cadastrar a primeira.</EstadoVazio>
        ) : (
          <table className="tabela tabela-pilha">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {lista.map((disciplina) => (
                <tr key={disciplina.id}>
                  <td data-rotulo="Código">
                    <span className="codigo">{disciplina.codigo}</span>
                  </td>
                  <td data-rotulo="Nome" className="celula-principal">
                    {disciplina.nome}
                  </td>
                  <td className="acoes">
                    <button type="button" className="botao-texto" onClick={() => setEditando(disciplina)}>
                      Editar
                    </button>
                    <button type="button" className="botao-texto perigo" onClick={() => setExcluindo(disciplina)}>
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
        <FormularioDisciplina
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
          titulo="Excluir disciplina"
          mensagemSucesso="Disciplina excluída."
          aoExcluir={() => api.disciplinas.excluir(excluindo.id)}
          aoConcluir={recarregar}
          aoFechar={() => setExcluindo(null)}
        >
          <p>
            Excluir <strong>{excluindo.codigo} - {excluindo.nome}</strong>? Disciplinas que já estão em um curso ou currículo não podem ser excluídas.
          </p>
        </ConfirmarExclusao>
      )}
    </div>
  );
}
