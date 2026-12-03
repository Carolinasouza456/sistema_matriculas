import { hojeIso } from './formatar';

// junta os campos encerrado e aberto da api em uma situação só
export function situacaoDoPeriodo(periodo) {
  if (periodo.encerrado) return 'ENCERRADO';
  if (periodo.aberto) return 'ABERTO';
  if (hojeIso() < periodo.dataInicio) return 'AGENDADO';
  return 'VENCIDO';
}

// o período em andamento ou, se não houver, o mais recente
export function periodoAtual(periodos) {
  const andamento = periodos.find((periodo) => !periodo.encerrado);
  if (andamento) return andamento;
  return [...periodos].sort((a, b) => b.semestre.localeCompare(a.semestre))[0] || null;
}
