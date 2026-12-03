// "2027-01-15" vira "15/01/2027" (sem passar por Date, para não deslocar o dia)
export function formatarData(iso) {
  if (!iso) return '';
  const [ano, mes, dia] = iso.split('T')[0].split('-');
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataHora(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function dataParaIso(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function hojeIso() {
  return dataParaIso(new Date());
}

export function somarDias(iso, dias) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return dataParaIso(new Date(ano, mes - 1, dia + dias));
}

// de julho em diante o próximo semestre é o primeiro do ano seguinte
export function semestreSugerido(hoje = new Date()) {
  const ano = hoje.getFullYear();
  return hoje.getMonth() >= 6 ? `${ano + 1}/1` : `${ano}/2`;
}

export function iniciais(nome) {
  const partes = (nome || '').trim().split(/\s+/);
  if (partes.length === 0 || !partes[0]) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

export function plural(quantidade, singular, pluralTexto) {
  return quantidade === 1 ? `${quantidade} ${singular}` : `${quantidade} ${pluralTexto}`;
}
