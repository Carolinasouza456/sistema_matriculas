import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useCarregar } from '../../hooks/useCarregar';
import { useAutenticacao } from '../../contexts/AutenticacaoContexto';
import Alerta from '../../components/Alerta';
import BarraVagas from '../../components/BarraVagas';
import CabecalhoPagina from '../../components/CabecalhoPagina';
import Carregando from '../../components/Carregando';
import EstadoVazio from '../../components/EstadoVazio';
import Pilula from '../../components/Pilula';
import { formatarData, plural } from '../../utils/formatar';
import { periodoAtual, situacaoDoPeriodo } from '../../utils/periodo';
import './Painel.css';

const MINIMO = 3;

export default function Painel() {
  const { usuario } = useAutenticacao();
  const { dados, carregando, erro } = useCarregar(() =>
    Promise.all([api.periodos.listar(), api.curriculos.listar(), api.alunos.listar(), api.professores.listar(), api.disciplinas.listar(), api.cursos.listar()]),
  );

  const [periodos, curriculos, alunos, professores, disciplinas, cursos] = dados || [[], [], [], [], [], []];
  const periodo = periodoAtual(periodos);
  const ofertas = periodo
    ? curriculos
        .filter((curriculo) => curriculo.semestre === periodo.semestre)
        .flatMap((curriculo) => curriculo.ofertas.map((oferta) => ({ ...oferta, curso: curriculo.curso })))
        .sort((a, b) => a.codigo.localeCompare(b.codigo))
    : [];
  const abaixoDoMinimo = ofertas.filter((oferta) => oferta.status === 'ABERTA' && oferta.inscritos < MINIMO).length;

  return (
    <div className="pagina">
      <CabecalhoPagina titulo={`Olá, ${usuario.nome.split(' ')[0]}`} descricao="Resumo do semestre: quem está cadastrado, como está o período de matrículas e quais turmas ainda precisam de alunos." />

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      {carregando ? (
        <div className="cartao">
          <Carregando />
        </div>
      ) : (
        <>
          <div className="grade-indicadores">
            <Link to="/secretaria/alunos" className="indicador indicador-link">
              <span className="indicador-valor">{alunos.length}</span>
              <span className="indicador-rotulo">{alunos.length === 1 ? 'aluno' : 'alunos'}</span>
            </Link>
            <Link to="/secretaria/professores" className="indicador indicador-link">
              <span className="indicador-valor">{professores.length}</span>
              <span className="indicador-rotulo">{professores.length === 1 ? 'professor' : 'professores'}</span>
            </Link>
            <Link to="/secretaria/disciplinas" className="indicador indicador-link">
              <span className="indicador-valor">{disciplinas.length}</span>
              <span className="indicador-rotulo">{disciplinas.length === 1 ? 'disciplina' : 'disciplinas'}</span>
            </Link>
            <Link to="/secretaria/cursos" className="indicador indicador-link">
              <span className="indicador-valor">{cursos.length}</span>
              <span className="indicador-rotulo">{cursos.length === 1 ? 'curso' : 'cursos'}</span>
            </Link>
          </div>

          <section className="cartao" aria-labelledby="painel-periodo">
            <div className="cartao-cabecalho">
              <h2 id="painel-periodo">Período de matrículas</h2>
              <Link to="/secretaria/periodos" className="botao botao-secundario botao-pequeno">
                Gerenciar períodos
              </Link>
            </div>
            {periodo ? (
              <div className="cartao-corpo painel-periodo">
                <div>
                  <span className="painel-semestre">{periodo.semestre}</span>
                  <span className="campo-dica">
                    {formatarData(periodo.dataInicio)} a {formatarData(periodo.dataFim)}
                  </span>
                </div>
                <Pilula valor={situacaoDoPeriodo(periodo)} />
              </div>
            ) : (
              <EstadoVazio titulo="Nenhum período cadastrado">
                Abra um período em <Link to="/secretaria/periodos">Períodos</Link> para liberar as matrículas.
              </EstadoVazio>
            )}
          </section>

          {periodo && (
            <section className="cartao" aria-labelledby="painel-turmas">
              <div className="cartao-cabecalho">
                <div>
                  <h2 id="painel-turmas">Turmas de {periodo.semestre}</h2>
                  {ofertas.length > 0 && (
                    <span className="campo-dica">
                      {abaixoDoMinimo > 0 ? `${plural(abaixoDoMinimo, 'turma ainda abaixo', 'turmas ainda abaixo')} do mínimo de ${MINIMO} alunos` : `Todas as turmas já têm o mínimo de ${MINIMO} alunos`}
                    </span>
                  )}
                </div>
                <Link to="/secretaria/curriculos" className="botao botao-secundario botao-pequeno">
                  Ver currículos
                </Link>
              </div>
              {ofertas.length === 0 ? (
                <EstadoVazio titulo="Este semestre ainda não tem currículo">
                  Gere o currículo em <Link to="/secretaria/curriculos">Currículos</Link> para o aluno poder escolher as disciplinas.
                </EstadoVazio>
              ) : (
                <table className="tabela tabela-pilha">
                  <thead>
                    <tr>
                      <th>Disciplina</th>
                      <th>Professor</th>
                      <th>Vagas</th>
                      <th>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ofertas.map((oferta) => (
                      <tr key={oferta.id}>
                        <td data-rotulo="Disciplina">
                          <span className="celula-principal">{oferta.disciplina}</span>
                          <span className="celula-secundaria codigo">{oferta.codigo}</span>
                        </td>
                        <td data-rotulo="Professor">{oferta.professor}</td>
                        <td data-rotulo="Vagas" className="painel-vagas">
                          <BarraVagas inscritos={oferta.inscritos} maximo={oferta.maximo} minimo={MINIMO} />
                        </td>
                        <td data-rotulo="Situação">
                          <Pilula valor={oferta.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          )}

          <section className="cartao" aria-labelledby="painel-fluxo">
            <div className="cartao-cabecalho">
              <h2 id="painel-fluxo">Como o semestre funciona</h2>
            </div>
            <ol className="fluxo">
              <li>
                <strong>Cadastre</strong> disciplinas, professores, cursos e alunos.
              </li>
              <li>
                <strong>Gere o currículo</strong> do semestre escolhendo o professor de cada disciplina.
              </li>
              <li>
                <strong>Abra o período</strong> e os alunos escolhem até 4 obrigatórias e 2 optativas.
              </li>
              <li>
                <strong>Encerre o período</strong>: turmas com 3 ou mais alunos ficam ativas e o sistema de cobranças recebe a lista final.
              </li>
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
