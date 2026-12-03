// mostra inscritos/máximo e um traço no mínimo de alunos para a turma abrir
export default function BarraVagas({ inscritos, maximo, minimo = 3 }) {
  const percentual = Math.min(100, (inscritos / maximo) * 100);
  const posicaoMinimo = (minimo / maximo) * 100;
  const tom = inscritos >= maximo ? 'cheia' : inscritos >= minimo ? 'ok' : 'baixa';

  let legenda = `${maximo - inscritos} vagas livres`;
  if (inscritos >= maximo) legenda = 'turma lotada';
  else if (inscritos < minimo) legenda = `faltam ${minimo - inscritos} para abrir`;

  return (
    <div className="vagas">
      <div
        className="vagas-trilho"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={maximo}
        aria-valuenow={inscritos}
        aria-label={`${inscritos} de ${maximo} vagas ocupadas`}
      >
        <div className={`vagas-preenchimento vagas-${tom}`} style={{ width: `${percentual}%` }} />
        <span className="vagas-minimo" style={{ left: `${posicaoMinimo}%` }} title={`mínimo de ${minimo} alunos`} />
      </div>
      <div className="vagas-legenda">
        <span>
          <strong>{inscritos}</strong>/{maximo}
        </span>
        <span className={`vagas-texto vagas-texto-${tom}`}>{legenda}</span>
      </div>
    </div>
  );
}
