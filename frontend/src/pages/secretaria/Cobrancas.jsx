import { api } from '../../services/api';
import { useCarregar } from '../../hooks/useCarregar';
import Alerta from '../../components/Alerta';
import CabecalhoPagina from '../../components/CabecalhoPagina';
import Carregando from '../../components/Carregando';
import EstadoVazio from '../../components/EstadoVazio';
import { formatarDataHora, plural } from '../../utils/formatar';
import './Cobrancas.css';

export default function Cobrancas() {
  const { dados, carregando, erro, recarregar } = useCarregar(api.cobrancas.listar);
  const lista = dados || [];

  return (
    <div className="pagina">
      <CabecalhoPagina
        titulo="Cobranças"
        descricao="Tudo o que o sistema de cobranças recebeu: uma notificação a cada matrícula ou cancelamento e outra com a lista final quando o período fecha."
      >
        <button type="button" className="botao botao-secundario" onClick={recarregar}>
          Atualizar
        </button>
      </CabecalhoPagina>

      {erro && <Alerta tipo="erro">{erro}</Alerta>}

      <div className="cartao">
        {carregando ? (
          <Carregando />
        ) : lista.length === 0 ? (
          <EstadoVazio titulo="Nenhuma notificação ainda">As notificações aparecem aqui assim que um aluno se matricular.</EstadoVazio>
        ) : (
          <table className="tabela tabela-pilha">
            <thead>
              <tr>
                <th>Quando</th>
                <th>Aluno</th>
                <th>Semestre</th>
                <th>Disciplinas cobradas</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((cobranca) => (
                <tr key={cobranca.id}>
                  <td data-rotulo="Quando">{formatarDataHora(cobranca.notificadoEm)}</td>
                  <td data-rotulo="Aluno">
                    <span className="celula-principal">{cobranca.alunoNome}</span>
                    <span className="celula-secundaria codigo">{cobranca.numeroMatricula}</span>
                  </td>
                  <td data-rotulo="Semestre">
                    <span className="codigo">{cobranca.semestre}</span>
                  </td>
                  <td data-rotulo="Disciplinas">
                    {cobranca.disciplinas.length === 0 ? (
                      <span className="campo-dica">Nenhuma disciplina</span>
                    ) : (
                      <ul className="cobranca-disciplinas" aria-label={plural(cobranca.disciplinas.length, 'disciplina', 'disciplinas')}>
                        {cobranca.disciplinas.map((disciplina) => (
                          <li key={disciplina}>{disciplina}</li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
