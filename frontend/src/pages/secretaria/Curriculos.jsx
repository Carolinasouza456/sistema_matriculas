import { useState } from 'react';
import { api } from '../../services/api';
import { useCarregar } from '../../hooks/useCarregar';
import { useAvisos } from '../../contexts/AvisosContexto';
import Alerta from '../../components/Alerta';
import BarraVagas from '../../components/BarraVagas';
import CabecalhoPagina from '../../components/CabecalhoPagina';
import Campo from '../../components/Campo';
import Carregando from '../../components/Carregando';
import ConfirmarExclusao from '../../components/ConfirmarExclusao';
import EstadoVazio from '../../components/EstadoVazio';
import Icone from '../../components/Icone';
import ModalFormulario from '../../components/ModalFormulario';
import Pilula from '../../components/Pilula';
import { plural, semestreSugerido } from '../../utils/formatar';
import './Curriculos.css';

function FormularioCurriculo({ cursos, disciplinas, professores, aoSalvar, aoFechar }) {
  const [cursoId, setCursoId] = useState('');
  const [semestre, setSemestre] = useState(semestreSugerido());
  // para cada disciplina do curso: entra no currículo? com qual professor?
  const [linhas, setLinhas] = useState({});
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const porId = new Map(disciplinas.map((disciplina) => [disciplina.id, disciplina]));
  const curso = cursos.find((outro) => outro.id === cursoId);
  const doCurso = curso ? curso.disciplinaIds.map((id) => porId.get(id)).filter(Boolean).sort((a, b) => a.codigo.localeCompare(b.codigo)) : [];

  function escolherCurso(id) {
    setCursoId(id);
    const escolhido = cursos.find((outro) => outro.id === id);
    const iniciais = {};
    (escolhido ? escolhido.disciplinaIds : []).forEach((disciplinaId) => {
      iniciais[disciplinaId] = { incluir: true, professorId: '' };
    });
    setLinhas(iniciais);
  }

  function mudar(disciplinaId, campos) {
    setErro('');
    setLinhas((atuais) => ({ ...atuais, [disciplinaId]: { ...atuais[disciplinaId], ...campos } }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    const escolhidas = doCurso.filter((disciplina) => linhas[disciplina.id]?.incluir);
    if (escolhidas.length === 0) {
      setErro('Marque ao menos uma disciplina para o currículo.');
      return;
    }
    const semProfessor = escolhidas.find((disciplina) => !linhas[disciplina.id].professorId);
    if (semProfessor) {
      setErro(`Escolha o professor de ${semProfessor.codigo} - ${semProfessor.nome}.`);
      return;
    }
    setSalvando(true);
    try {
      await api.curriculos.gerar({
        cursoId,
        semestre: semestre.trim(),
        ofertas: escolhidas.map((disciplina) => ({ disciplinaId: disciplina.id, professorId: linhas[disciplina.id].professorId })),
      });
      aoSalvar(semestre.trim());
    } catch (e) {
      setErro(e.message);
      setSalvando(false);
    }
  }

  return (
    <ModalFormulario titulo="Gerar currículo do semestre" idFormulario="form-curriculo" erro={erro} salvando={salvando} aoFechar={aoFechar} rotuloSalvar="Gerar currículo" largo>
      <form id="form-curriculo" className="formulario" onSubmit={enviar}>
        <div className="grade-campos">
          <Campo id="cur-curso" rotulo="Curso">
            <select id="cur-curso" required value={cursoId} onChange={(e) => escolherCurso(e.target.value)}>
              <option value="">Escolha o curso</option>
              {cursos.map((opcao) => (
                <option key={opcao.id} value={opcao.id}>
                  {opcao.nome}
                </option>
              ))}
            </select>
          </Campo>
          <Campo id="cur-semestre" rotulo="Semestre" dica="Formato AAAA/1 ou AAAA/2.">
            <input id="cur-semestre" type="text" required pattern="\d{4}/[12]" title="Use o formato 2027/1 ou 2027/2" value={semestre} onChange={(e) => setSemestre(e.target.value)} />
          </Campo>
        </div>

        {cursos.length === 0 && <Alerta tipo="aviso">Cadastre um curso antes de gerar o currículo.</Alerta>}
        {professores.length === 0 && <Alerta tipo="aviso">Cadastre professores para poder atribuí-los às disciplinas.</Alerta>}

        {curso && (
          <fieldset className="oferta-grupo">
            <legend>Disciplinas e professores</legend>
            <p className="campo-dica">Desmarque as disciplinas que não serão oferecidas neste semestre. Cada turma abre com 3 alunos e aceita até 60.</p>
            <div className="oferta-lista">
              {doCurso.map((disciplina) => {
                const linha = linhas[disciplina.id] || { incluir: false, professorId: '' };
                return (
                  <div key={disciplina.id} className={linha.incluir ? 'oferta-linha' : 'oferta-linha oferta-desmarcada'}>
                    <label className="marca-linha">
                      <input type="checkbox" checked={linha.incluir} onChange={(e) => mudar(disciplina.id, { incluir: e.target.checked })} />
                      <span>
                        <span className="codigo">{disciplina.codigo}</span> {disciplina.nome}
                      </span>
                    </label>
                    <select aria-label={`Professor de ${disciplina.codigo}`} disabled={!linha.incluir} value={linha.professorId} onChange={(e) => mudar(disciplina.id, { professorId: e.target.value })}>
                      <option value="">Professor...</option>
                      {professores.map((professor) => (
                        <option key={professor.id} value={professor.id}>
                          {professor.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </fieldset>
        )}
      </form>
    </ModalFormulario>
  );
}

export default function Curriculos() {
  const { dados, carregando, erro, recarregar } = useCarregar(() => Promise.all([api.curriculos.listar(), api.cursos.listar(), api.disciplinas.listar(), api.professores.listar()]));
  const { avisar } = useAvisos();
  const [gerando, setGerando] = useState(false);
  const [excluindo, setExcluindo] = useState(null);

  const [curriculos, cursos, disciplinas, professores] = dados || [[], [], [], []];
  const lista = [...curriculos].sort((a, b) => b.semestre.localeCompare(a.semestre) || a.curso.localeCompare(b.curso));

  return (
    <div className="pagina">
      <CabecalhoPagina titulo="Currículos" descricao="O currículo reúne as disciplinas que um curso oferece em um semestre e o professor de cada uma. É a partir dele que o aluno escolhe.">
        <button type="button" className="botao botao-primario" onClick={() => setGerando(true)}>
          <Icone nome="adicionar" tamanho={18} />
          Gerar currículo
        </button>
      </CabecalhoPagina>

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      {carregando ? (
        <div className="cartao">
          <Carregando />
        </div>
      ) : lista.length === 0 ? (
        <div className="cartao">
          <EstadoVazio titulo="Nenhum currículo gerado">Escolha o curso, o semestre e o professor de cada disciplina para gerar o primeiro.</EstadoVazio>
        </div>
      ) : (
        lista.map((curriculo) => (
          <section key={curriculo.id} className="cartao" aria-labelledby={`curriculo-${curriculo.id}`}>
            <div className="cartao-cabecalho">
              <div>
                <h2 id={`curriculo-${curriculo.id}`}>
                  {curriculo.semestre} <span className="curriculo-curso">· {curriculo.curso}</span>
                </h2>
                <span className="campo-dica">{plural(curriculo.ofertas.length, 'disciplina oferecida', 'disciplinas oferecidas')}</span>
              </div>
              <button type="button" className="botao-texto perigo" onClick={() => setExcluindo(curriculo)}>
                Excluir currículo
              </button>
            </div>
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
                {[...curriculo.ofertas]
                  .sort((a, b) => a.codigo.localeCompare(b.codigo))
                  .map((oferta) => (
                    <tr key={oferta.id}>
                      <td data-rotulo="Disciplina">
                        <span className="celula-principal">{oferta.disciplina}</span>
                        <span className="celula-secundaria codigo">{oferta.codigo}</span>
                      </td>
                      <td data-rotulo="Professor">{oferta.professor}</td>
                      <td data-rotulo="Vagas" className="curriculo-vagas">
                        <BarraVagas inscritos={oferta.inscritos} maximo={oferta.maximo} />
                      </td>
                      <td data-rotulo="Situação">
                        <Pilula valor={oferta.status} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        ))
      )}

      {gerando && (
        <FormularioCurriculo
          cursos={cursos}
          disciplinas={disciplinas}
          professores={[...professores].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))}
          aoFechar={() => setGerando(false)}
          aoSalvar={(semestre) => {
            setGerando(false);
            avisar(`Currículo de ${semestre} gerado.`);
            recarregar();
          }}
        />
      )}
      {excluindo && (
        <ConfirmarExclusao
          titulo="Excluir currículo"
          mensagemSucesso="Currículo excluído."
          aoExcluir={() => api.curriculos.excluir(excluindo.id)}
          aoConcluir={recarregar}
          aoFechar={() => setExcluindo(null)}
        >
          <p>
            Excluir o currículo de <strong>{excluindo.curso}</strong> em <strong>{excluindo.semestre}</strong>? Só é possível enquanto ninguém estiver matriculado e o período não tiver sido encerrado.
          </p>
        </ConfirmarExclusao>
      )}
    </div>
  );
}
