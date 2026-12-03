import { useState } from 'react';
import { api } from '../../services/api';
import { useCarregar } from '../../hooks/useCarregar';
import { useAvisos } from '../../contexts/AvisosContexto';
import Alerta from '../../components/Alerta';
import BarraVagas from '../../components/BarraVagas';
import CabecalhoPagina from '../../components/CabecalhoPagina';
import Carregando from '../../components/Carregando';
import Confirmacao from '../../components/Confirmacao';
import EstadoVazio from '../../components/EstadoVazio';
import Pilula from '../../components/Pilula';
import { formatarData, plural } from '../../utils/formatar';
import { situacaoDoPeriodo } from '../../utils/periodo';
import './Matricula.css';

// uma fileira de bolinhas: quantas vagas de escolha o aluno já usou
function Contador({ rotulo, usados, total }) {
  return (
    <div className="contador" role="group" aria-label={`${rotulo}: ${usados} de ${total}`}>
      <span className="contador-rotulo">{rotulo}</span>
      <span className="contador-pontos" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < usados ? 'ponto ponto-cheio' : 'ponto'} />
        ))}
      </span>
      <strong className="contador-valor">
        {usados}/{total}
      </strong>
    </div>
  );
}

function FaixaPeriodo({ periodo }) {
  const situacao = situacaoDoPeriodo(periodo);
  if (situacao === 'ABERTO') {
    return (
      <Alerta tipo="ok" titulo={`Matrículas abertas até ${formatarData(periodo.dataFim)}`}>
        Você pode se matricular e cancelar à vontade até o fim do prazo.
      </Alerta>
    );
  }
  if (situacao === 'ENCERRADO') {
    return (
      <Alerta tipo="info" titulo={`Período ${periodo.semestre} encerrado`}>
        Abaixo está o resultado final: as turmas com 3 ou mais alunos foram ativadas.
      </Alerta>
    );
  }
  if (situacao === 'AGENDADO') {
    return (
      <Alerta tipo="aviso" titulo="As matrículas ainda não abriram">
        O período começa em {formatarData(periodo.dataInicio)}.
      </Alerta>
    );
  }
  return (
    <Alerta tipo="aviso" titulo="O prazo de matrícula terminou">
      A secretaria vai encerrar o período em breve. Já não é possível alterar as escolhas.
    </Alerta>
  );
}

export default function Matricula() {
  const { dados: painel, setDados, carregando, erro, recarregar } = useCarregar(api.matricula.painel);
  const { avisar } = useAvisos();
  const [ocupadaId, setOcupadaId] = useState(null);
  const [cancelando, setCancelando] = useState(null);
  const [soMinhas, setSoMinhas] = useState(false);

  async function matricular(item, tipo) {
    setOcupadaId(item.oferta.id);
    try {
      const antes = item.oferta.inscritos;
      const novo = await api.matricula.matricular(item.oferta.id, tipo);
      setDados(novo);
      const depois = novo.ofertas.find((outro) => outro.oferta.id === item.oferta.id).oferta;
      let mensagem = `Matrícula em ${item.oferta.codigo} confirmada (${tipo === 'OBRIGATORIA' ? '1ª opção' : 'alternativa'}). O sistema de cobranças foi notificado.`;
      if (antes < novo.minimoAlunos && depois.inscritos >= novo.minimoAlunos) mensagem += ` A turma chegou ao mínimo de ${novo.minimoAlunos} alunos e será aberta.`;
      if (depois.inscritos >= depois.maximo) mensagem += ' Foi a última vaga: a turma ficou lotada.';
      avisar(mensagem);
    } catch (e) {
      avisar(e.message, 'erro');
      recarregar();
    } finally {
      setOcupadaId(null);
    }
  }

  async function cancelar() {
    const item = cancelando;
    setOcupadaId(item.oferta.id);
    try {
      setDados(await api.matricula.cancelar(item.oferta.id));
      avisar(`Matrícula em ${item.oferta.codigo} cancelada. O sistema de cobranças foi notificado.`);
    } catch (e) {
      avisar(e.message, 'erro');
      recarregar();
    } finally {
      setOcupadaId(null);
      setCancelando(null);
    }
  }

  if (carregando) {
    return (
      <div className="pagina">
        <CabecalhoPagina titulo="Matrícula" />
        <div className="cartao">
          <Carregando />
        </div>
      </div>
    );
  }

  if (!painel) {
    return (
      <div className="pagina">
        <CabecalhoPagina titulo="Matrícula" />
        <Alerta tipo="erro">{erro || 'Não foi possível carregar a matrícula.'}</Alerta>
      </div>
    );
  }

  const periodo = painel.periodo;
  if (!periodo) {
    return (
      <div className="pagina">
        <CabecalhoPagina titulo="Matrícula" descricao={painel.curso} />
        <div className="cartao">
          <EstadoVazio titulo="Ainda não há período de matrícula">A secretaria vai abrir o período do próximo semestre. Volte aqui quando ele começar.</EstadoVazio>
        </div>
      </div>
    );
  }

  const aberto = periodo.aberto;
  const encerrado = periodo.encerrado;
  const itens = [...painel.ofertas].sort((a, b) => a.oferta.codigo.localeCompare(b.oferta.codigo));
  const minhas = itens.filter((item) => item.minhaEscolha);
  const exibidos = soMinhas ? minhas : itens;
  const ativas = minhas.filter((item) => item.minhaSituacao === 'CONFIRMADA').length;
  const canceladas = minhas.length - ativas;

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Matrícula" descricao={`${painel.curso} · semestre ${periodo.semestre}`} />

      {erro && <Alerta tipo="erro">{erro}</Alerta>}
      <FaixaPeriodo periodo={periodo} />

      {encerrado ? (
        <section className="cartao cartao-corpo resultado-aluno" aria-label="Resultado final">
          <p>
            {minhas.length === 0
              ? 'Você não se matriculou em nenhuma disciplina neste semestre.'
              : `Você ficou com ${plural(ativas, 'disciplina confirmada', 'disciplinas confirmadas')}${canceladas > 0 ? ` e ${plural(canceladas, 'cancelada', 'canceladas')} por falta de alunos` : ''}.`}
          </p>
        </section>
      ) : (
        <section className="cartao cartao-corpo contadores" aria-label="Suas escolhas">
          <Contador rotulo="1ª opção (obrigatórias)" usados={painel.obrigatorias} total={painel.maximoObrigatorias} />
          <Contador rotulo="Alternativas (optativas)" usados={painel.optativas} total={painel.maximoOptativas} />
        </section>
      )}

      <div className="filtro" role="group" aria-label="Filtrar disciplinas">
        <button type="button" className="filtro-botao" aria-pressed={!soMinhas} onClick={() => setSoMinhas(false)}>
          Todas ({itens.length})
        </button>
        <button type="button" className="filtro-botao" aria-pressed={soMinhas} onClick={() => setSoMinhas(true)}>
          Minhas ({minhas.length})
        </button>
      </div>

      {itens.length === 0 ? (
        <div className="cartao">
          <EstadoVazio titulo="O currículo deste semestre ainda não foi gerado">A secretaria precisa gerar o currículo do seu curso para você poder escolher.</EstadoVazio>
        </div>
      ) : exibidos.length === 0 ? (
        <div className="cartao">
          <EstadoVazio titulo="Você ainda não escolheu nenhuma disciplina">Volte para “Todas” e use os botões de matrícula.</EstadoVazio>
        </div>
      ) : (
        <ul className="disciplinas">
          {exibidos.map((item) => {
            const { oferta } = item;
            const lotada = oferta.inscritos >= oferta.maximo;
            const semObrigatorias = painel.obrigatorias >= painel.maximoObrigatorias;
            const semOptativas = painel.optativas >= painel.maximoOptativas;
            const trabalhando = ocupadaId !== null;
            const motivos = [];
            if (lotada) motivos.push('Turma lotada: todas as vagas foram preenchidas.');
            else {
              if (semObrigatorias) motivos.push(`Você já usou as ${painel.maximoObrigatorias} vagas de 1ª opção.`);
              if (semOptativas) motivos.push(`Você já usou as ${painel.maximoOptativas} vagas de alternativa.`);
            }

            return (
              <li key={oferta.id} className={item.minhaEscolha ? 'disciplina disciplina-minha' : 'disciplina'}>
                <div className="disciplina-topo">
                  <span className="codigo">{oferta.codigo}</span>
                  {oferta.status !== 'ABERTA' && <Pilula valor={oferta.status} />}
                </div>
                <h3>{oferta.disciplina}</h3>
                <p className="disciplina-professor">Prof. {oferta.professor}</p>
                <BarraVagas inscritos={oferta.inscritos} maximo={oferta.maximo} minimo={painel.minimoAlunos} />

                <div className="disciplina-acoes">
                  {item.minhaEscolha ? (
                    <>
                      <div className="chips">
                        <Pilula valor={item.minhaEscolha} />
                        {item.minhaSituacao === 'DISCIPLINA_CANCELADA' && <Pilula valor="DISCIPLINA_CANCELADA" />}
                      </div>
                      {aberto && (
                        <button type="button" className="botao botao-secundario botao-pequeno" disabled={trabalhando} onClick={() => setCancelando(item)}>
                          Cancelar matrícula
                        </button>
                      )}
                    </>
                  ) : aberto ? (
                    <>
                      <div className="disciplina-botoes">
                        <button type="button" className="botao botao-primario botao-pequeno" disabled={trabalhando || lotada || semObrigatorias} onClick={() => matricular(item, 'OBRIGATORIA')}>
                          Matricular (1ª opção)
                        </button>
                        <button type="button" className="botao botao-secundario botao-pequeno" disabled={trabalhando || lotada || semOptativas} onClick={() => matricular(item, 'OPTATIVA')}>
                          Matricular (alternativa)
                        </button>
                      </div>
                      {motivos.map((motivo) => (
                        <p key={motivo} className="disciplina-motivo">
                          {motivo}
                        </p>
                      ))}
                    </>
                  ) : (
                    <p className="disciplina-motivo">{encerrado ? 'Você não se matriculou nesta disciplina.' : 'Matrículas fechadas.'}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {cancelando && (
        <Confirmacao titulo="Cancelar matrícula" rotuloConfirmar="Cancelar matrícula" perigo ocupado={ocupadaId !== null} aoConfirmar={cancelar} aoCancelar={() => setCancelando(null)}>
          <p>
            Cancelar sua matrícula em <strong>{cancelando.oferta.codigo} - {cancelando.oferta.disciplina}</strong>? A vaga volta para a turma e o sistema de cobranças será avisado.
          </p>
        </Confirmacao>
      )}
    </div>
  );
}
