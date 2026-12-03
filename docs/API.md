# Contrato da API REST

Base: `http://localhost:8080/api`. Corpo e respostas em JSON (UTF-8). Datas em ISO-8601 (`2027-01-15`, `2026-12-02T10:30:00Z`).
Todas as rotas, exceto `POST /auth/login`, exigem o cabeçalho `Authorization: Bearer <token>`.

## Erros

Toda resposta de erro tem o mesmo corpo, pronto para exibir ao usuário: `{ "mensagem": "Limite de 4 disciplinas obrigatórias (1ª opção) atingido." }`

| Status | Quando |
|---|---|
| 400 | corpo inválido (campo obrigatório vazio, formato errado) |
| 401 | sem token, token expirado ou login/senha incorretos |
| 403 | o perfil não pode usar a rota (ou professor consultando turma de outro) |
| 404 | registro não encontrado |
| 409 | regra de negócio violada ou registro duplicado |

## Perfis

| Prefixo da rota | Perfil |
|---|---|
| `/api/auth/**` | qualquer usuário autenticado (menos o login) |
| `/api/secretaria/**` | SECRETARIA |
| `/api/aluno/**` | ALUNO |
| `/api/professor/**` | PROFESSOR |

## Autenticação

`POST /auth/login`: `{ "login": "marina", "senha": "123456" }`

```json
{ "token": "Zr0n...", "usuario": { "id": "665f...", "nome": "Marina Alves", "login": "marina", "perfil": "ALUNO" } }
```

`perfil`: `ALUNO` | `PROFESSOR` | `SECRETARIA`. O token vale 8 horas.
`GET /auth/eu`: devolve o objeto `usuario`. `POST /auth/logout`: 204, invalida o token.

## Secretaria

### Disciplinas `/secretaria/disciplinas`
`GET` lista `[{ "id", "codigo", "nome" }]`. `POST` (201) e `PUT /{id}`: `{ "codigo": "ES101", "nome": "Algoritmos" }`. `DELETE /{id}` (204; 409 se estiver em curso ou currículo).

### Cursos `/secretaria/cursos`
`GET` lista `[{ "id", "nome", "numeroCreditos", "disciplinaIds": ["..."] }]`. `POST` (201) e `PUT /{id}`: `{ "nome", "numeroCreditos", "disciplinaIds": ["..."] }` (ao menos uma disciplina). `DELETE /{id}` (204; 409 se houver alunos ou currículos).

### Professores `/secretaria/professores`
`GET` lista `[{ "id", "nome", "login" }]`. `POST` (201) e `PUT /{id}`: `{ "nome", "login", "senha" }`. Na edição, `senha` vazia mantém a atual. Senha: 6 a 72 caracteres. `login` único. `DELETE /{id}` (204; 409 se estiver em currículo).

### Alunos `/secretaria/alunos`
`GET` lista `[{ "id", "nome", "login", "numeroMatricula", "cursoId", "curso" }]`. `POST` (201) e `PUT /{id}`: `{ "nome", "login", "senha", "numeroMatricula", "cursoId" }`. `DELETE /{id}` (204; 409 se tiver matrículas).

### Currículos `/secretaria/curriculos`
A secretaria gera o currículo de um curso para um semestre, escolhendo as disciplinas e o professor de cada uma.

`GET` lista:

```json
[{ "id": "...", "cursoId": "...", "curso": "Engenharia de Software", "semestre": "2027/1",
   "ofertas": [{ "id": "...", "disciplinaId": "...", "codigo": "ES101", "disciplina": "Algoritmos e Estruturas de Dados",
                 "professorId": "...", "professor": "Helena Duarte", "inscritos": 4, "maximo": 60, "status": "ABERTA" }] }]
```

`status` da oferta: `ABERTA` (matrículas em andamento) | `ATIVA` (fechou com 3 ou mais alunos) | `CANCELADA` (fechou com menos de 3).

`POST` (201): `{ "cursoId": "...", "semestre": "2027/1", "ofertas": [{ "disciplinaId": "...", "professorId": "..." }] }`. O semestre usa o formato `AAAA/1` ou `AAAA/2`. 409 se o curso já tem currículo no semestre, se alguma disciplina não é do curso ou se o período do semestre já foi encerrado.
`DELETE /{id}` (204; 409 se já houver inscritos ou o período foi encerrado).

### Períodos de matrícula `/secretaria/periodos`
`GET` lista `[{ "id", "semestre", "dataInicio", "dataFim", "encerrado": false, "aberto": true }]` (`aberto` = hoje entre início e fim e ainda não encerrado).
`POST` (201): `{ "semestre": "2027/1", "dataInicio": "2026-12-01", "dataFim": "2026-12-31" }`. 409 se já existe período no semestre ou se há outro período em andamento.
`POST /{id}/encerrar`: encerra o período e devolve o `PeriodoView`. Cada oferta do semestre com 3 ou mais inscritos fica `ATIVA`; as outras ficam `CANCELADA` e as matrículas nelas viram `DISCIPLINA_CANCELADA`. O sistema de cobranças recebe a lista final de cada aluno. Uma rotina agendada faz o mesmo sozinha quando a data de fim passa.

### Cobranças `/secretaria/cobrancas`
`GET` lista o que o sistema de cobranças recebeu, mais recentes primeiro:
`[{ "id", "alunoNome", "numeroMatricula", "semestre", "disciplinas": ["ES101 - Algoritmos e Estruturas de Dados"], "notificadoEm" }]`

## Aluno

### Painel de matrícula `GET /aluno/matricula`

```json
{
  "periodo": { "id": "...", "semestre": "2027/1", "dataInicio": "2026-12-01", "dataFim": "2026-12-16", "encerrado": false, "aberto": true },
  "curso": "Engenharia de Software",
  "ofertas": [
    { "oferta": { "id": "...", "disciplinaId": "...", "codigo": "ES101", "disciplina": "...", "professorId": "...", "professor": "Helena Duarte",
                  "inscritos": 4, "maximo": 60, "status": "ABERTA" },
      "minhaEscolha": "OBRIGATORIA", "minhaSituacao": "CONFIRMADA" }
  ],
  "obrigatorias": 1, "optativas": 0, "maximoObrigatorias": 4, "maximoOptativas": 2, "minimoAlunos": 3
}
```

`minhaEscolha` (`OBRIGATORIA` = 1ª opção | `OPTATIVA` = alternativa) e `minhaSituacao` (`CONFIRMADA` | `DISCIPLINA_CANCELADA`) vêm `null` quando o aluno não está matriculado na disciplina. `periodo` vem `null` se nunca houve período; depois de encerrado, o painel mostra o último período com o resultado final (status das ofertas e `minhaSituacao`). As ofertas são as do currículo do curso do aluno naquele semestre.

### Matricular `POST /aluno/matricula/itens`
`{ "ofertaId": "...", "tipo": "OBRIGATORIA" }` devolve o painel atualizado. 409 com mensagem pronta quando: não há período aberto; a disciplina não é do currículo do aluno; já está matriculado; passaria de 4 obrigatórias ou de 2 optativas; a disciplina já tem 60 alunos. Depois de matricular, o sistema de cobranças é notificado.

### Cancelar `DELETE /aluno/matricula/itens/{ofertaId}`
Devolve o painel atualizado. Só vale com o período aberto. Notifica o sistema de cobranças.

## Professor

`GET /professor/turmas`: `[{ "ofertaId", "semestre", "curso", "codigo", "disciplina", "inscritos", "status" }]` (semestre mais recente primeiro).
`GET /professor/turmas/{ofertaId}/alunos`: `[{ "nome", "numeroMatricula", "tipo" }]` (somente matrículas confirmadas, em ordem alfabética). 403 se a turma é de outro professor.

## Dados de demonstração

Criados na primeira execução com o banco vazio (`APP_DADOS_DEMO=true`). Senha de todos: `123456`.

| Perfil | Login | Nome |
|---|---|---|
| Secretaria | `secretaria` | Secretaria Acadêmica |
| Professor | `helena` | Helena Duarte |
| Professor | `otavio` | Otávio Mendes |
| Professor | `beatriz` | Beatriz Nogueira |
| Aluno | `marina` | Marina Alves (sem matrículas, para a demonstração ao vivo) |
| Aluno | `pedro` | Pedro Rocha |
| Aluno | `julia` | Júlia Campos |
| Aluno | `rafael` | Rafael Lima |
| Aluno | `ficticio01` a `ficticio59` | alunos de apoio que enchem a turma de Redes |

Curso: Engenharia de Software, 192 créditos, disciplinas ES101 a ES108 (Algoritmos e Estruturas de Dados, Desenvolvimento de Aplicações Web, Programação Modular, Banco de Dados, Engenharia de Requisitos, Arquitetura de Software, Interação Humano-Computador, Redes de Computadores). Semestre `2027/1` com currículo completo e período aberto (começa ontem e termina em 15 dias). Helena leciona ES101, ES104 e ES107; Otávio, ES102, ES105 e ES108; Beatriz, ES103 e ES106.

Duas turmas já vêm preparadas: ES107 (IHC) com 2 inscritos, então a próxima matrícula faz a turma atingir o mínimo de 3; ES108 (Redes) com 59 inscritos, então a próxima matrícula ocupa a última vaga e a turma fecha.
