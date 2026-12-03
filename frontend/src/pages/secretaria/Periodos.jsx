import { useState } from 'react';
import { api } from '../../services/api';
import { useCarregar } from '../../hooks/useCarregar';
import { useAvisos } from '../../contexts/AvisosContexto';
import Alerta from '../../components/Alerta';
import CabecalhoPagina from '../../components/CabecalhoPagina';
import Campo from '../../components/Campo';
import Carregando from '../../components/Carregando';
import Confirmacao from '../../components/Confirmacao';
import EstadoVazio from '../../components/EstadoVazio';
import Icone from '../../components/Icone';
import ModalFormulario from '../../components/ModalFormulario';
import Pilula from '../../components/Pilula';
import { formatarData, hojeIso, plural, semestreSugerido, somarDias } from '../../utils/formatar';
import { situacaoDoPeriodo } from '../../utils/periodo';
import './Periodos.css';

function FormularioPeriodo({ aoSalvar, aoFechar }) {
  const [semestre, setSemestre] = useState(semestreSugerido());
  const [dataInicio, setDataInicio] = useState(hojeIso());
  const [dataFim, setDataFim] = useState(somarDias(hojeIso(), 15));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    if (dataFim < dataInicio) {
      setErro('A data de fim não pode ser anterior à data de início.');
      return;
    }
    setSalvando(true);
    try {
      await api.periodos.criar({ semestre: semestre.trim(), dataInicio, dataFim });
      aoSalvar();
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <ModalFormulario titulo="Novo período de matrícula" idFormulario="form-periodo" erro={erro} salvando={salvando} aoFechar={aoFechar} rotuloSalvar="Abrir período">
      <form id="form-periodo" className="formulario" onSubmit={enviar}>
        <Campo id="per-semestre" rotulo="Semestre" dica="Formato AAAA/1 ou AAAA/2, por exemplo 2027/1.">
          <input id="per-semestre" type="text" required pattern="\d{4}/[12]" title="Use o formato 2027/1 ou 2027/2" value={semestre} onChange={(e) => setSemestre(e.target.value)} />
        </Campo>
        <div className="grade-campos">
          <Campo id="per-inicio" rotulo="Início das matrículas">
            <input id="per-inicio" type="date" required value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
          </Campo>
          <Campo id="per-fim" rotulo="Fim das matrículas">
            <input id="per-fim" type="date" required value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
          </Campo>
        </div>
      </form>
    </ModalFormulario>
  );
}

// o que aconteceu com cada turma quando o período fechou
function ResultadoEncerramento({ resultado, aoFechar }) {
  const ativas = resultado.ofertas.filter((oferta) => oferta.status === 'ATIVA');
  const canceladas = resultado.ofertas.filter((oferta) => oferta.status === 'CANCELADA');

  return (
    <section className="cartao resultado" aria-labelledby="resultado-titulo">
      <div className="cartao-cabecalho">
        <h2 id="resultado-titulo">Resultado do período {resultado.semestre}</h2>
        <button type="button" className="botao botao-secundario botao-pequeno" onClick={aoFechar}>
          Dispensar
        </button>
      </div>
      <div className="cartao-corpo resultado-corpo">
        <div className="grade-indicadores">
          <div className="indicador">
            <span className="indicador-valor resultado-ativas">{ativas.length}</span>
            <span className="indicador-rotulo">{ativas.length === 1 ? 'turma ativa' : 'turmas ativas'}</span>
          </div>
          <div className="indicador">
            <span className="indicador-valor resultado-canceladas">{canceladas.length}</span>
            <span className="indicador-rotulo">{canceladas.length === 1 ? 'turma cancelada' : 'turmas canceladas'}</span>
          </div>
          <div className="indicador">
            <span className="indicador-valor">{resultado.alunosNotificados}</span>
            <span className="indicador-rotulo">{resultado.alunosNotificados === 1 ? 'aluno na cobrança' : 'alunos na cobrança'}</span>
          </div>
        </div>
        <p className="resultado-nota">Turmas com 3 ou mais alunos ficam ativas; as outras são canceladas e as matrículas nelas viram “disciplina cancelada”. O sistema de cobranças já recebeu a lista final de cada aluno.</p>
        {resultado.ofertas.length > 0 && (
          <ul className="resultado-lista">
            {resultado.ofertas.map((oferta) => (
              <li key={oferta.id}>
                <span className="codigo">{oferta.codigo}</span>
                <span className="resultado-nome">{oferta.disciplina}</span>
                <span className="resultado-inscritos">{plural(oferta.inscritos, 'aluno', 'alunos')}</span>
                <Pilula valor={oferta.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function Periodos() {
  const { dados, carregando, erro, recarregar } = useCarregar(api.periodos.listar);
  const { avisar } = useAvisos();
  const [criando, setCriando] = useState(false);
  const [encerrando, setEncerrando] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState(null);

  const lista = [...(dados || [])].sort((a, b) => b.semestre.localeCompare(a.semestre));
  const emAndamento = lista.some((periodo) => !periodo.encerrado);

  async function encerrar() {
    const periodo = encerrando;
    setOcupado(true);
    try {
      await api.periodos.encerrar(periodo.id);
      // o resultado de cada turma vem do currículo e das cobranças do semestre
      const [curriculos, cobrancas] = await Promise.all([api.curriculos.listar(), api.cobrancas.listar()]);
      const ofertas = curriculos.filter((curriculo) => curriculo.semestre === periodo.semestre).flatMap((curriculo) => curriculo.ofertas);
      const alunos = new Set(cobrancas.filter((cobranca) => cobranca.semestre === periodo.semestre).map((cobranca) => cobranca.numeroMatricula));
      setResultado({ semestre: periodo.semestre, ofertas, alunosNotificados: alunos.size });
      avisar(`Período ${periodo.semestre} encerrado.`);
    } catch (e) {
      avisar(e.message, 'erro');
    } finally {
      setOcupado(false);
      setEncerrando(null);
      recarregar();
    }
  }

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Períodos de matrícula" descricao="Enquanto o período está aberto os alunos podem se matricular e cancelar. Ao encerrar, as turmas com menos de 3 alunos são canceladas.">
        <button type="button" className="botao botao-primario" onClick={() => setCriando(true)} disabled={emAndamento} title={emAndamento ? 'Encerre o período em andamento antes de abrir outro.' : undefined}>
          <Icone nome="adicionar" tamanho={18} />
          Novo período
        </button>
      </CabecalhoPagina>

      {emAndamento && <Alerta tipo="info">Há um período em andamento. Só é possível abrir outro depois de encerrá-lo.</Alerta>}
      {erro && <Alerta tipo="erro">{erro}</Alerta>}
      {resultado && <ResultadoEncerramento resultado={resultado} aoFechar={() => setResultado(null)} />}

      <div className="cartao">
        {carregando ? (
          <Carregando />
        ) : lista.length === 0 ? (
          <EstadoVazio titulo="Nenhum período cadastrado">Abra o primeiro período para liberar as matrículas dos alunos.</EstadoVazio>
        ) : (
          <table className="tabela tabela-pilha">
            <thead>
              <tr>
                <th>Semestre</th>
                <th>Início</th>
                <th>Fim</th>
                <th>Situação</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {lista.map((periodo) => (
                <tr key={periodo.id}>
                  <td data-rotulo="Semestre" className="celula-principal">
                    {periodo.semestre}
                  </td>
                  <td data-rotulo="Início">{formatarData(periodo.dataInicio)}</td>
                  <td data-rotulo="Fim">{formatarData(periodo.dataFim)}</td>
                  <td data-rotulo="Situação">
                    <Pilula valor={situacaoDoPeriodo(periodo)} />
                  </td>
                  <td className="acoes">
                    {!periodo.encerrado && (
                      <button type="button" className="botao botao-secundario botao-pequeno" onClick={() => setEncerrando(periodo)}>
                        Encerrar período
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {criando && (
        <FormularioPeriodo
          aoFechar={() => setCriando(false)}
          aoSalvar={() => {
            setCriando(false);
            avisar('Período aberto.');
            recarregar();
          }}
        />
      )}
      {encerrando && (
        <Confirmacao titulo={`Encerrar o período ${encerrando.semestre}?`} rotuloConfirmar="Encerrar período" perigo ocupado={ocupado} aoConfirmar={encerrar} aoCancelar={() => setEncerrando(null)}>
          <p>As turmas com 3 ou mais alunos ficam ativas. As com menos de 3 são canceladas e as matrículas nelas viram “disciplina cancelada”.</p>
          <p>O sistema de cobranças recebe a lista final de cada aluno. Depois de encerrado, o período não pode ser reaberto.</p>
        </Confirmacao>
      )}
    </div>
  );
}
