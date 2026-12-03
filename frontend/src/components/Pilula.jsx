// texto e cor de cada status que a api devolve
const ROTULOS = {
  ABERTA: ['Aberta', 'info'],
  ATIVA: ['Ativa', 'ok'],
  CANCELADA: ['Cancelada', 'erro'],
  CONFIRMADA: ['Confirmada', 'ok'],
  DISCIPLINA_CANCELADA: ['Disciplina cancelada', 'aviso'],
  OBRIGATORIA: ['1ª opção', 'neutro'],
  OPTATIVA: ['Alternativa', 'neutro'],
  ABERTO: ['Aberto', 'ok'],
  ENCERRADO: ['Encerrado', 'neutro'],
  AGENDADO: ['Agendado', 'info'],
  VENCIDO: ['Encerrando', 'aviso'],
};

export default function Pilula({ valor }) {
  const [texto, tom] = ROTULOS[valor] || [valor, 'neutro'];
  return <span className={`pilula pilula-${tom}`}>{texto}</span>;
}
