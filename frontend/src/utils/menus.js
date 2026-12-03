// itens do menu lateral de cada perfil
export const MENUS = {
  SECRETARIA: [
    { caminho: '/secretaria', rotulo: 'Painel', icone: 'painel', exato: true },
    { caminho: '/secretaria/periodos', rotulo: 'Períodos', icone: 'periodo' },
    { caminho: '/secretaria/curriculos', rotulo: 'Currículos', icone: 'curriculo' },
    { caminho: '/secretaria/cursos', rotulo: 'Cursos', icone: 'curso' },
    { caminho: '/secretaria/disciplinas', rotulo: 'Disciplinas', icone: 'disciplina' },
    { caminho: '/secretaria/professores', rotulo: 'Professores', icone: 'professor' },
    { caminho: '/secretaria/alunos', rotulo: 'Alunos', icone: 'aluno' },
    { caminho: '/secretaria/cobrancas', rotulo: 'Cobranças', icone: 'cobranca' },
  ],
  ALUNO: [{ caminho: '/aluno', rotulo: 'Matrícula', icone: 'matricula', exato: true }],
  PROFESSOR: [{ caminho: '/professor', rotulo: 'Minhas turmas', icone: 'turma', exato: true }],
};

export const ROTULO_PERFIL = {
  SECRETARIA: 'Secretaria',
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor',
};

export function caminhoInicial(perfil) {
  return perfil === 'SECRETARIA' ? '/secretaria' : perfil === 'PROFESSOR' ? '/professor' : '/aluno';
}
