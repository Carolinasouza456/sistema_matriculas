import { useState } from 'react';
import { api } from '../../services/api';
import { useCarregar } from '../../hooks/useCarregar';
import Alerta from '../../components/Alerta';
import BarraVagas from '../../components/BarraVagas';
import CabecalhoPagina from '../../components/CabecalhoPagina';
import Carregando from '../../components/Carregando';
import EstadoVazio from '../../components/EstadoVazio';
import Modal from '../../components/Modal';
import Pilula from '../../components/Pilula';
import { plural } from '../../utils/formatar';
import './Turmas.css';

const MAXIMO = 60;
const MINIMO = 3;

// janela com a lista de alunos confirmados de uma turma
function AlunosDaTurma({ turma, aoFechar }) {
  const { dados, carregando, erro } = useCarregar(() => api.turmas.alunos(turma.ofertaId));
  const alunos = dados || [];

  return (
    <Modal
      titulo={`${turma.codigo} · ${turma.disciplina}`}
      aoFechar={aoFechar}
      largo
      rodape={
        <button type="button" className="botao botao-secundario" onClick={aoFechar}>
          Fechar
        </button>
      }
    >
      <div className="formulario">
        <p className="campo-dica">
          Semestre {turma.semestre} · {turma.curso}
        </p>
        {erro && <Alerta tipo="erro">{erro}</Alerta>}
        {carregando ? (
          <Carregando linhas={3} />
        ) : !erro && alunos.length === 0 ? (
          <EstadoVazio titulo="Nenhum aluno confirmado nesta turma">{turma.status === 'CANCELADA' ? 'A turma foi cancelada por não atingir o mínimo de alunos.' : 'Os alunos aparecem aqui conforme se matriculam.'}</EstadoVazio>
        ) : (
          !erro && (
            <div className="alunos-tabela">
              <table className="tabela tabela-pilha">
                <thead>
                  <tr>
                    <th>Aluno</th>
                    <th>Matrícula</th>
                    <th>Escolha</th>
                  </tr>
                </thead>
                <tbody>
                  {alunos.map((aluno) => (
                    <tr key={aluno.numeroMatricula}>
                      <td data-rotulo="Aluno" className="celula-principal">
                        {aluno.nome}
                      </td>
                      <td data-rotulo="Matrícula">
                        <span className="codigo">{aluno.numeroMatricula}</span>
                      </td>
                      <td data-rotulo="Escolha">
                        <Pilula valor={aluno.tipo} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </Modal>
  );
}

export default function Turmas() {
  const { dados, carregando, erro, recarregar } = useCarregar(api.turmas.listar);
  const [aberta, setAberta] = useState(null);
  const turmas = dados || [];

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Minhas turmas" descricao="As turmas em que você leciona. Abra uma delas para ver os alunos matriculados.">
        <button type="button" className="botao botao-secundario" onClick={recarregar}>
          Atualizar
        </button>
      </CabecalhoPagina>

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      {carregando ? (
        <div className="cartao">
          <Carregando />
        </div>
      ) : turmas.length === 0 ? (
        <div className="cartao">
          <EstadoVazio titulo="Você ainda não leciona nenhuma turma">Quando a secretaria incluir você em um currículo, as turmas aparecem aqui.</EstadoVazio>
        </div>
      ) : (
        <ul className="turmas">
          {turmas.map((turma) => (
            <li key={turma.ofertaId} className="turma">
              <div className="turma-topo">
                <span className="codigo">{turma.codigo}</span>
                <Pilula valor={turma.status} />
              </div>
              <h2>{turma.disciplina}</h2>
              <p className="turma-curso">
                {turma.curso} · {turma.semestre}
              </p>
              <BarraVagas inscritos={turma.inscritos} maximo={MAXIMO} minimo={MINIMO} />
              <button type="button" className="botao botao-primario botao-pequeno turma-botao" onClick={() => setAberta(turma)}>
                Ver alunos ({plural(turma.inscritos, 'inscrito', 'inscritos')})
              </button>
            </li>
          ))}
        </ul>
      )}

      {aberta && <AlunosDaTurma turma={aberta} aoFechar={() => setAberta(null)} />}
    </div>
  );
}
