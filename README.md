# Sistema de Matrículas

Aplicação web para a matrícula de alunos em disciplinas: a secretaria monta o currículo do semestre, os alunos escolhem suas disciplinas durante o período de matrículas, as turmas com poucos alunos são canceladas e o sistema de cobranças é avisado a cada mudança.

Laboratório 03 da disciplina Desenvolvimento e Integração de Aplicações Web (DIAW), Engenharia de Software, PUC Minas. Professor: João Paulo Aramuni.

## Status do Projeto

![Java](https://img.shields.io/badge/Java-25-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.x-brightgreen) ![React](https://img.shields.io/badge/React-19-blue) ![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-green)

Todos os itens do enunciado foram implementados: diagramas (versão 1 e versão 2 revisada), projeto Spring Boot, login, protótipo funcional com MongoDB Atlas e este README.

## Índice

- [Links Úteis](#links-úteis)
- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades Principais](#funcionalidades-principais)
- [Casos de Uso e Histórias de Usuário](#casos-de-uso-e-histórias-de-usuário)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Arquitetura](#arquitetura)
  - [Diagramas](#diagramas)
  - [O que mudou da versão 1 para a versão 2](#o-que-mudou-da-versão-1-para-a-versão-2)
  - [Entendendo o back-end Spring Boot do zero](#entendendo-o-back-end-spring-boot-do-zero)
  - [Onde cada regra do enunciado está no código](#onde-cada-regra-do-enunciado-está-no-código)
- [Instalação e Execução](#instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Configurar o MongoDB Atlas](#configurar-o-mongodb-atlas)
  - [Variáveis de Ambiente](#variáveis-de-ambiente)
  - [Instalação de Dependências](#instalação-de-dependências)
  - [Como Executar a Aplicação](#como-executar-a-aplicação)
  - [Problemas comuns](#problemas-comuns)
- [Deploy](#deploy)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Demonstração](#demonstração)
- [Testes](#testes)
- [Documentações utilizadas](#documentações-utilizadas)
- [Autores](#autores)
- [Agradecimentos](#agradecimentos)
- [Licença](#licença)

## Links Úteis

- Contrato da API (rotas, corpos JSON e erros): [docs/API.md](docs/API.md)
- Diagramas da versão 1: [docs/modelos/v1](docs/modelos/v1)
- Diagramas da versão 2 (revisada): [docs/modelos/v2](docs/modelos/v2)
- README do front-end: [frontend/README.md](frontend/README.md)
- Enunciado: Laboratório 03, Sistema de Matrículas (PDF da disciplina)

## Sobre o Projeto

Na PUC Minas, a matrícula em disciplinas é um momento de muita disputa: turmas lotam, outras ficam vazias e a secretaria precisa decidir o que abre. Este sistema automatiza esse processo seguindo as regras do enunciado:

- A secretaria cadastra cursos, disciplinas, professores e alunos, e gera o currículo de cada curso por semestre.
- O aluno entra com login e senha e, durante o período de matrículas, escolhe até **4 disciplinas obrigatórias (1ª opção)** e até **2 optativas (alternativas)**. Ele pode cancelar e trocar à vontade até o fim do período.
- Cada turma aceita no máximo **60 alunos**. Ao chegar a 60, as inscrições daquela turma se fecham.
- Quando o período termina, a turma com **3 ou mais alunos** fica **ATIVA**; com menos, fica **CANCELADA**.
- Toda vez que o aluno se matricula ou cancela, o **sistema de cobranças é notificado** com a lista atual de disciplinas dele.
- O professor consulta quais alunos estão matriculados em cada uma de suas disciplinas.

O sistema de cobranças é externo e não faz parte do laboratório. Aqui ele é representado por uma interface (`SistemaCobranca`) com uma implementação simulada que grava as notificações no banco, e a secretaria pode ver tudo o que foi enviado na tela **Cobranças**. Para ligar a um sistema real, basta escrever outra implementação da interface.

O layout é original: cores de caderno universitário, títulos em Fraunces e texto em Inter, barras de vagas em cada turma e avisos que explicam o que aconteceu a cada ação ("a turma chegou ao mínimo de 3 alunos", "foi a última vaga").

## Funcionalidades Principais

**Para todos**
- Login com senha protegida (hash BCrypt) e sessão por token com validade de 8 horas.
- Cada perfil só enxerga e só acessa o que lhe pertence (aluno, professor, secretaria).

**Aluno**
- Ver as disciplinas do currículo do seu curso no semestre, com professor, vagas livres e quantos alunos faltam para a turma abrir.
- Matricular-se como 1ª opção (máximo 4) ou alternativa (máximo 2). Botões que passariam do limite ficam desabilitados e explicam o motivo.
- Cancelar a matrícula enquanto o período estiver aberto.
- Depois do encerramento, ver o resultado final: turma ativa ou cancelada.

**Professor**
- Ver as turmas que leciona e o número de inscritos.
- Abrir a lista de alunos de cada turma (nome, número de matrícula e tipo de escolha).

**Secretaria**
- Painel com totais, período atual e turmas que ainda precisam de alunos.
- Cadastro (criar, editar, excluir) de cursos, disciplinas, professores e alunos.
- Gerar o currículo de um curso em um semestre, escolhendo disciplinas e o professor de cada uma.
- Abrir e encerrar períodos de matrícula. O encerramento também acontece sozinho na data final.
- Consultar as notificações enviadas ao sistema de cobranças.

## Casos de Uso e Histórias de Usuário

Diagrama de casos de uso (versão 2):

![Casos de uso](docs/modelos/v2/casos-de-uso.png)

| Código | História de usuário | Critérios de aceite |
|---|---|---|
| US01 | Como usuário, quero entrar com login e senha para acessar minha área com segurança. | Senha errada mostra erro. Sem login, nenhuma tela ou rota da API abre. Cada perfil cai na sua tela. |
| US02 | Como aluno, quero ver as disciplinas do currículo do meu curso no semestre, com professor e vagas, para escolher o que cursar. | Aparecem só as disciplinas do meu curso. Cada uma mostra inscritos de 60 e quantos faltam para abrir. |
| US03 | Como aluno, quero me matricular em até 4 disciplinas como 1ª opção para montar meu semestre. | A 5ª obrigatória é recusada com mensagem clara. Não é possível se matricular duas vezes na mesma disciplina. |
| US04 | Como aluno, quero indicar até 2 alternativas (optativas) para ter um plano B se uma turma for cancelada. | A 3ª optativa é recusada. |
| US05 | Como aluno, quero cancelar uma matrícula enquanto o período está aberto para trocar minha escolha. | Cancelar libera a vaga e o limite. Fora do período não é permitido. |
| US06 | Como aluno, quero ver o resultado final no fim do período para saber em quais turmas fiquei. | Turmas com 3 ou mais alunos aparecem como ativas. As demais aparecem como canceladas e minha matrícula nelas é marcada como "disciplina cancelada". |
| US07 | Como professor, quero ver minhas turmas e quantos alunos há em cada para acompanhar a procura. | Só aparecem as minhas turmas, do semestre mais recente para o mais antigo. |
| US08 | Como professor, quero ver a lista de alunos de uma disciplina para conhecer a turma. | Lista em ordem alfabética com nome, matrícula e tipo. Turma de outro professor responde 403. |
| US09 | Como secretaria, quero manter cursos (nome, número de créditos e disciplinas) para refletir a grade da universidade. | Um curso exige ao menos uma disciplina. Não exclui curso com alunos ou currículos. |
| US10 | Como secretaria, quero manter disciplinas para ter o catálogo atualizado. | O código é único. Não exclui disciplina que está em curso ou currículo. |
| US11 | Como secretaria, quero manter professores para atribuí-los às turmas. | Login único. Senha de 6 a 72 caracteres. Na edição, senha vazia mantém a atual. |
| US12 | Como secretaria, quero manter alunos e vinculá-los a um curso para que vejam o currículo certo. | Número de matrícula e login únicos. Não exclui aluno que já tem matrículas. |
| US13 | Como secretaria, quero gerar o currículo de um curso para um semestre, escolhendo disciplinas e professores. | Uma só vez por curso e semestre. As disciplinas precisam ser do curso. Não gera para semestre já encerrado. |
| US14 | Como secretaria, quero abrir um período de matrículas com data de início e fim para controlar quando os alunos podem escolher. | Um período por semestre. Não abre dois períodos ao mesmo tempo. |
| US15 | Como secretaria, quero encerrar o período para definir quais turmas abrem. | Turma com 3 ou mais alunos vira ATIVA, as outras viram CANCELADA. O sistema também encerra sozinho quando a data final passa. |
| US16 | Como secretaria, quero consultar o que foi enviado à cobrança para conferir se o aviso saiu. | Lista as notificações mais recentes primeiro, com aluno, semestre e disciplinas. |
| US17 | Como sistema de cobranças, quero ser avisado a cada matrícula, cancelamento e fechamento de período para cobrar só o que o aluno cursa. | A notificação traz a lista atual de disciplinas confirmadas do aluno no semestre. |

## Tecnologias Utilizadas

### Front-end

- **Biblioteca:** React 19 com react-router-dom 7
- **Linguagem:** JavaScript (ES modules)
- **Estilização:** CSS puro, com um arquivo por página e arquivos globais para variáveis, layout e componentes (tema claro e escuro automático)
- **Fontes:** Fraunces e Inter, instaladas pelo npm (@fontsource), sem depender de internet
- **Estado:** Context API (usuário logado e avisos na tela)
- **Build:** Vite 8

### Back-end

- **Linguagem:** Java 25 (JDK 25)
- **Framework:** Spring Boot 4.0.x (Spring Web MVC, Spring Security, Bean Validation, Spring Data MongoDB)
- **Banco de dados:** MongoDB Atlas
- **Acesso a dados:** Spring Data MongoDB (repositórios)
- **Autenticação:** Spring Security com token de sessão guardado no banco e senhas com BCrypt
- **Build:** Maven (com o Maven Wrapper incluído, não precisa instalar o Maven)
- **Testes:** JUnit 5, Mockito e AssertJ

## Arquitetura

O sistema é um **monólito em camadas** com o front-end separado:

1. **Front-end React** (navegador) conversa com o back-end por HTTP, enviando e recebendo JSON.
2. **Segurança:** a cada requisição, o `FiltroToken` lê o cabeçalho `Authorization: Bearer <token>`, descobre quem é o usuário e a `SegurancaConfig` confere se o perfil dele pode usar aquela rota.
3. **Controllers** recebem a requisição, validam o corpo e chamam um service. Não têm regra de negócio.
4. **Services** contêm as regras (limites, períodos, ativação das turmas, notificação de cobrança).
5. **Repositories** (Spring Data) leem e gravam no MongoDB Atlas.
6. **Model** reúne as entidades, algumas com regras próprias (por exemplo, `Matricula.adicionarItem` recusa a 5ª obrigatória).

Decisões importantes:

- **Referências por id.** No MongoDB, uma oferta guarda o `disciplinaId` e o `professorId` em vez de objetos inteiros. As telas recebem DTOs já montados.
- **Controle das 60 vagas sem corrida.** A vaga é reservada por uma atualização atômica no banco (`$inc` só se `totalInscritos < 60`). Dois alunos clicando ao mesmo tempo na última vaga nunca passam de 60.
- **Duas abas abertas não furam o limite do aluno.** A `Matricula` tem versão (`@Version`) e um índice único por aluno e semestre.
- **Encerramento automático.** Uma rotina agendada (`@Scheduled`) confere a cada minuto se algum período passou da data final.
- **Cobrança desacoplada.** Os services conhecem só a interface `SistemaCobranca`.
- **Limitação assumida:** o login usa token opaco guardado no banco em vez de JWT. É mais simples de entender e permite encerrar a sessão no servidor.

### Diagramas

| Classes (v2) | Arquitetura (v2) |
| :---: | :---: |
| <img src="docs/modelos/v2/classes.png" alt="Diagrama de classes" width="420"> | <img src="docs/modelos/v2/arquitetura.png" alt="Diagrama de arquitetura" width="420"> |

| Sequência: matricular-se | Estados de uma turma |
| :---: | :---: |
| <img src="docs/modelos/v2/sequencia-matricular.png" alt="Diagrama de sequência da matrícula" width="520"> | <img src="docs/modelos/v2/estados-oferta.png" alt="Diagrama de estados da turma" width="320"> |

Os arquivos `.puml` ficam ao lado das imagens e podem ser editados e renderizados com o PlantUML.

### O que mudou da versão 1 para a versão 2

Os diagramas da versão 1 foram feitos antes de programar. Ao implementar, o modelo foi revisado e a versão 2 reflete o que existe no código.

**Casos de uso**
- Novos casos: consultar currículo e vagas, consultar resultado da matrícula, consultar cobranças enviadas.
- Novo ator: o relógio do sistema, que encerra períodos vencidos sozinho.
- Cancelar matrícula e encerrar período também notificam a cobrança (antes só a matrícula notificava).

**Classes**
- Novas: `Sessao` (token de login), `NotificacaoCobranca` (o que a cobrança recebe) e o enum `StatusItem` (confirmada ou disciplina cancelada).
- `OfertaDisciplina` passou a guardar `totalInscritos` e a decidir o próprio status em `encerrarInscricoes()`.
- `Matricula` ganhou `versao` (bloqueio otimista) e métodos para listar itens confirmados.
- `PeriodoMatricula` ganhou `venceu()`, usado pela rotina agendada.
- Relações entre documentos viraram ids (`cursoId`, `professorId`...), por causa do MongoDB.
- Camada de serviço incluída no diagrama, com `NotificadorCobranca` e `SistemaCobrancaSimulado`.

**Arquitetura**
- Incluídos o filtro de token e CORS, o agendador e as coleções do MongoDB.

**Novos diagramas:** sequência da matrícula e estados da turma.

### Entendendo o back-end Spring Boot do zero

**O que é uma API?** É um programa que fica esperando pedidos pela rede. O front-end pede (por exemplo, "me dê as disciplinas") e a API responde com dados em JSON. Cada tipo de pedido tem um **endereço** (`/api/aluno/matricula`) e um **verbo HTTP**: `GET` busca, `POST` cria ou executa uma ação, `PUT` altera, `DELETE` remove.

**O que é o Spring Boot?** É um framework Java que monta quase tudo sozinho. Ao rodar o projeto, ele sobe um servidor web (porta 8080), procura as classes marcadas com anotações (as palavras com `@`) e liga uma na outra. Você escreve as classes, e ele cria os objetos e entrega a quem precisa deles.

**O que é o Maven?** É a ferramenta que baixa as bibliotecas e compila o projeto. O arquivo `pom.xml` lista as bibliotecas (Spring Web, MongoDB, Security...). O `mvnw` é o Maven que vem dentro do projeto, por isso você não precisa instalar nada além do JDK.

**O caminho de um pedido**, usando "matricular-se" como exemplo:

```
Navegador -> FiltroToken (quem é você?) -> MatriculaController (recebe o JSON)
          -> MatriculaService (aplica as regras) -> Repository (grava no MongoDB)
```

**As anotações mais usadas aqui:**

| Anotação | Para que serve |
|---|---|
| `@SpringBootApplication` | Marca a classe que inicia tudo (`MatriculasApplication`). |
| `@RestController` e `@RequestMapping("/api/...")` | A classe responde a pedidos HTTP naquele endereço e devolve JSON. |
| `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping` | Ligam um método a um verbo HTTP. |
| `@Valid` e `@NotBlank` | Recusam o pedido (erro 400) se algum campo obrigatório estiver vazio. |
| `@Service` | Classe com as regras de negócio. |
| `@Document("colecao")` | A classe vira um documento numa coleção do MongoDB (como uma tabela, mas guarda JSON). |
| `@Id`, `@Indexed(unique = true)`, `@CompoundIndex` | Chave do documento e índices que impedem duplicados (login, código da disciplina, aluno + semestre). |
| `@Scheduled` | Roda um método de tempos em tempos (encerrar períodos vencidos). |
| `@Value("${chave}")` | Lê um valor do `application.properties` ou das variáveis de ambiente. |

**Repositórios.** Um repositório é uma interface que estende `MongoRepository`. Só de declarar `findByLogin(String login)`, o Spring Data entende o nome do método e monta a consulta. Para as operações que precisam ser atômicas (reservar vaga) usamos `@Query` e `@Update`.

**Erros.** As regras lançam `RegraNegocioException` (409), `NaoEncontradoException` (404), `AcessoNegadoException` (403) e `CredenciaisInvalidasException` (401). A classe `TratadorErros` converte cada uma em uma resposta JSON `{ "mensagem": "..." }`, que o front-end exibe ao usuário.

**Login.** `POST /api/auth/login` confere a senha com BCrypt, cria uma `Sessao` no banco com um token aleatório e devolve o token. O front-end guarda o token e o envia em todas as chamadas seguintes. `POST /api/auth/logout` apaga a sessão.

### Onde cada regra do enunciado está no código

| Regra do enunciado | Onde está |
|---|---|
| Até 4 obrigatórias (1ª opção) e 2 optativas (alternativas) | `Matricula.adicionarItem` (testado em `MatriculaTest`) |
| Máximo de 60 alunos por disciplina | `OfertaRepository.ocuparVaga` e `OfertaDisciplina.MAXIMO_ALUNOS` |
| Mínimo de 3 alunos: ATIVA ou CANCELADA | `OfertaDisciplina.encerrarInscricoes` e `PeriodoService.processarEncerramento` |
| Períodos em que o aluno pode se matricular e cancelar | `PeriodoMatricula.estaAberto` e `PeriodoService.exigirPeriodoAberto` |
| Secretaria gera o currículo do semestre | `CurriculoService.gerar` |
| Curso com nome, créditos e várias disciplinas | `Curso` e `CursoService` |
| Cobrança notificada após a matrícula | `NotificadorCobranca` e `SistemaCobranca` |
| Professor vê os alunos de cada disciplina | `TurmaService.listarAlunos` |
| Todos os usuários têm senha e precisam fazer login | `AutenticacaoService`, `FiltroToken` e `SegurancaConfig` |

## Instalação e Execução

### Pré-requisitos

- **Java JDK 25** (confira com `java -version`)
- **Node.js 20 ou superior** com npm
- **Uma conta gratuita no MongoDB Atlas** (passo a passo abaixo)
- Git, para clonar o repositório

### Configurar o MongoDB Atlas

1. Crie uma conta em [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) e entre.
2. Crie um **cluster gratuito (M0)**. Escolha qualquer provedor e região.
3. Em **Database Access**, crie um usuário com senha (anote os dois). Evite símbolos na senha; se usar, será preciso codificá-los na URL.
4. Em **Network Access**, clique em **Add IP Address**. Adicione o seu IP atual, ou **Allow access from anywhere** (`0.0.0.0/0`) para testes na faculdade.
5. Em **Database**, clique em **Connect**, depois **Drivers**, e copie a *connection string*. Ela se parece com:
   `mongodb+srv://usuario:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority`
6. Troque `<db_password>` pela senha do usuário.

Não é preciso criar banco nem coleções: o sistema cria tudo na primeira execução.

### Variáveis de Ambiente

**Back-end:** copie o arquivo de exemplo e preencha.

```bash
cd backend
cp .env.example .env
```

Conteúdo do `.env` (o arquivo não vai para o GitHub):

```properties
MONGODB_URI=mongodb+srv://usuario:senha@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
MONGODB_DATABASE=matriculas
APP_SECRETARIA_LOGIN=secretaria
APP_SECRETARIA_SENHA=123456
APP_DADOS_DEMO=true
```

| Variável | Para que serve |
|---|---|
| `MONGODB_URI` | Connection string do Atlas. Sem ela, tenta um MongoDB local em `localhost:27017`. |
| `MONGODB_DATABASE` | Nome do banco (padrão `matriculas`). |
| `APP_SECRETARIA_LOGIN` e `APP_SECRETARIA_SENHA` | Conta da secretaria criada na primeira execução. |
| `APP_DADOS_DEMO` | `true` cria alunos, professores, curso, currículo e período de exemplo se o banco estiver vazio. Use `false` para começar do zero. |
| `APP_CORS_ORIGENS` | (opcional) Endereços do front-end autorizados, separados por vírgula. Padrão: `http://localhost:5173`. |

**Front-end:** só é preciso mudar se a API não estiver em `http://localhost:8080/api`. Copie `frontend/.env.example` para `frontend/.env` e ajuste `VITE_API_URL`.

### Instalação de Dependências

```bash
# front-end
cd frontend
npm install
```

O back-end baixa as bibliotecas sozinho na primeira execução do Maven.

### Como Executar a Aplicação

**Terminal 1: back-end (Spring Boot)**

```bash
cd backend
./mvnw spring-boot:run        # no Windows: mvnw.cmd spring-boot:run
```

Espere aparecer `Started MatriculasApplication`. A API fica em `http://localhost:8080`. Na primeira execução com o banco vazio, os dados de demonstração são criados (leva alguns segundos por causa do cálculo dos hashes de senha).

**Terminal 2: front-end (React + Vite)**

```bash
cd frontend
npm run dev
```

Abra `http://localhost:5173`.

**Contas de demonstração** (senha de todas: `123456`)

| Perfil | Login | Observação |
|---|---|---|
| Secretaria | `secretaria` | Cadastros, currículos, períodos e cobranças |
| Professor | `helena`, `otavio`, `beatriz` | Helena: ES101, ES104, ES107. Otávio: ES102, ES105, ES108. Beatriz: ES103, ES106 |
| Aluno | `marina` | Sem matrículas, ideal para a demonstração ao vivo |
| Aluno | `pedro`, `julia`, `rafael` | Alunos extras |
| Aluno | `ficticio01` a `ficticio59` | Enchem a turma de Redes (ES108) |

Os dados de exemplo têm o curso de Engenharia de Software (192 créditos), as disciplinas ES101 a ES108 e o semestre `2027/1` com o período de matrículas **aberto a partir do dia da primeira execução e por 15 dias**. Para recomeçar a demonstração, apague as coleções do banco no Atlas (Browse Collections) e suba o back-end de novo.

### Problemas comuns

| Sintoma | O que fazer |
|---|---|
| `release version 25 not supported` ou erro de versão do Java | O JDK instalado não é o 25. Instale o JDK 25 e confira `java -version` e `JAVA_HOME`. |
| Back-end demora e falha com `MongoTimeoutException` | O Atlas está barrando seu IP (Network Access) ou a connection string está errada. |
| `Authentication failed` | Usuário ou senha do Atlas incorretos. Se a senha tem símbolos como `@` ou `/`, codifique-os (`@` vira `%40`). |
| `Port 8080 was already in use` | Feche o outro programa na porta 8080 ou suba com `./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8081` e ajuste `VITE_API_URL`. |
| O front-end abre, mas o login diz "Failed to fetch" | O back-end não está rodando ou o `VITE_API_URL` aponta para o lugar errado. |
| Erro de CORS no console do navegador | Se o front-end roda em outra porta, informe o endereço em `APP_CORS_ORIGENS`. |
| Matrículas "fechadas" nos dados de exemplo | O período de demonstração já venceu. Apague as coleções e suba de novo, ou abra um novo período na tela **Períodos**. |

## Deploy

Geração dos artefatos de produção:

```bash
# back-end: gera backend/target/matriculas-1.0.0.jar
cd backend && ./mvnw clean package

# front-end: gera frontend/dist com arquivos estáticos
cd frontend && npm run build
```

Para rodar o jar, defina as variáveis de ambiente (`MONGODB_URI`, `APP_CORS_ORIGENS` com o endereço onde o front-end ficar) e execute `java -jar backend/target/matriculas-1.0.0.jar`. A pasta `dist` pode ser servida por qualquer hospedagem estática. Antes do `npm run build`, defina `VITE_API_URL` com o endereço público da API. Neste laboratório não foi feito deploy.

## Estrutura de Pastas

```
sistema-matriculas/
├── README.md
├── docs/
│   ├── API.md                 contrato da API REST
│   ├── modelos/v1/            diagramas da primeira versão
│   ├── modelos/v2/            diagramas revisados
│   └── telas/                 capturas de tela do protótipo
├── backend/
│   ├── pom.xml
│   ├── mvnw, mvnw.cmd         Maven Wrapper
│   ├── .env.example
│   └── src/
│       ├── main/java/br/pucminas/matriculas/
│       │   ├── MatriculasApplication.java
│       │   ├── config/        segurança, CORS, hash de senha, dados de exemplo
│       │   ├── security/      FiltroToken
│       │   ├── controller/    rotas REST
│       │   ├── service/       regras de negócio e cobrança
│       │   ├── repository/    acesso ao MongoDB
│       │   ├── model/         entidades e enums
│       │   ├── dto/           corpos de requisição e resposta
│       │   └── exception/     erros e tratador
│       ├── main/resources/application.properties
│       └── test/java/...      testes JUnit
└── frontend/
    ├── package.json, vite.config.js, index.html
    └── src/
        ├── main.jsx, App.jsx  rotas
        ├── pages/             Login, aluno/, professor/, secretaria/ (cada página com seu CSS)
        ├── components/        peças reutilizáveis (modal, barra de vagas, campos...)
        ├── contexts/          usuário logado e avisos
        ├── services/api.js    chamadas à API
        ├── hooks/, utils/
        └── styles/            variáveis, layout e componentes globais
```

## Demonstração

### Aplicação Web

| Login | Painel da secretaria |
| :---: | :---: |
| <img src="docs/telas/login.png" alt="Tela de login" width="420"> | <img src="docs/telas/secretaria-painel.png" alt="Painel da secretaria" width="420"> |
| **Aluno: escolha das disciplinas** | **Aluno: resultado final do semestre** |
| <img src="docs/telas/aluno-matricula.png" alt="Matrícula do aluno" width="420"> | <img src="docs/telas/aluno-matricula-resultado.png" alt="Resultado final" width="420"> |
| **Professor: minhas turmas** | **Professor: alunos da turma** |
| <img src="docs/telas/professor-turmas.png" alt="Turmas do professor" width="420"> | <img src="docs/telas/professor-alunos.png" alt="Alunos da turma" width="420"> |
| **Secretaria: períodos** | **Secretaria: currículos** |
| <img src="docs/telas/secretaria-periodos.png" alt="Períodos" width="420"> | <img src="docs/telas/secretaria-curriculos.png" alt="Currículos" width="420"> |
| **Secretaria: gerar currículo** | **Secretaria: cobranças enviadas** |
| <img src="docs/telas/secretaria-curriculo-form.png" alt="Gerar currículo" width="420"> | <img src="docs/telas/secretaria-cobrancas.png" alt="Cobranças" width="420"> |
| **Secretaria: cursos** | **Celular (390 px de largura)** |
| <img src="docs/telas/secretaria-cursos.png" alt="Cursos" width="420"> | <img src="docs/telas/mobile-aluno-matricula.png" alt="Versão para celular" width="200"> |

As capturas foram feitas com os dados de demonstração descritos acima, servidos por uma API simulada que segue o contrato de [docs/API.md](docs/API.md). Ao rodar o back-end real, as telas são as mesmas.

### Roteiro para apresentar

1. Entre como `marina` (aluno). Nenhuma disciplina escolhida ainda.
2. Matricule-se em **ES107** (1ª opção). A turma tinha 2 alunos e agora chega a 3: o aviso diz que ela abrirá.
3. Matricule-se em **ES108**. Era a última vaga (60 de 60): a turma fica lotada e o botão some para os outros alunos.
4. Escolha mais duas obrigatórias (ES101, ES102) e tente uma quinta: o botão está desabilitado e explica o limite. Faça o mesmo com a terceira optativa.
5. Cancele uma disciplina e veja o limite ser liberado.
6. Saia e entre como `otavio` (professor). Abra **Ver alunos** em ES108 e veja os 60 inscritos.
7. Saia e entre como `secretaria`. Em **Cobranças**, veja as notificações enviadas. Em **Períodos**, clique em **Encerrar período**.
8. Em **Currículos**, veja as turmas como ativas ou canceladas. Em seguida, entre de novo como `marina` e veja o resultado final.
9. Para o próximo semestre: em **Períodos**, abra o `2027/2` e, em **Currículos**, gere o currículo.

### Exemplo de saída no Terminal (API)

Login:

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"marina","senha":"123456"}'
```

```json
{ "token": "Zr0n...", "usuario": { "id": "665f...", "nome": "Marina Alves", "login": "marina", "perfil": "ALUNO" } }
```

Matricular-se (usa o token recebido):

```bash
curl -X POST http://localhost:8080/api/aluno/matricula/itens \
  -H "Authorization: Bearer Zr0n..." -H "Content-Type: application/json" \
  -d '{"ofertaId":"<id da oferta>","tipo":"OBRIGATORIA"}'
```

Uma regra violada devolve, por exemplo, `409` com `{ "mensagem": "Limite de 4 disciplinas obrigatórias (1ª opção) atingido." }`. Todas as rotas estão em [docs/API.md](docs/API.md).

Principais rotas:

| Perfil | Rotas |
|---|---|
| Qualquer | `POST /api/auth/login`, `GET /api/auth/eu`, `POST /api/auth/logout` |
| Secretaria | `/api/secretaria/` + `disciplinas`, `cursos`, `professores`, `alunos`, `curriculos`, `periodos` (e `POST periodos/{id}/encerrar`), `cobrancas` |
| Aluno | `GET /api/aluno/matricula`, `POST /api/aluno/matricula/itens`, `DELETE /api/aluno/matricula/itens/{ofertaId}` |
| Professor | `GET /api/professor/turmas`, `GET /api/professor/turmas/{ofertaId}/alunos` |

## Testes

Testes do back-end (JUnit 5 e Mockito):

```bash
cd backend
./mvnw test
```

| Teste | O que confere |
|---|---|
| `MatriculaTest` | 4 obrigatórias e 2 optativas aceitas; 5ª obrigatória, 3ª optativa e disciplina repetida recusadas; cancelar libera o limite |
| `OfertaDisciplinaTest` | Vaga até 59 inscritos; com 2 alunos a turma é cancelada, com 3 fica ativa |
| `PeriodoMatriculaTest` | Período aberto do início ao fim; encerrado não abre de novo |
| `MatriculaServiceTest` | Matricular grava e notifica a cobrança; turma lotada não grava nada; fora do período não matricula; a vaga é devolvida se a gravação falhar |
| `PeriodoServiceTest` | Ao encerrar, turma com 3 é ativada e turma com 2 é cancelada |

O front-end não tem testes automatizados. Ele foi conferido no navegador, com um roteiro automatizado em Playwright rodando contra a API simulada (login de cada perfil, limites de matrícula, turma lotada, encerramento de período, currículo novo e tela de celular). Esse roteiro não faz parte do repositório.

## Documentações utilizadas

- [Spring Boot](https://docs.spring.io/spring-boot/reference/)
- [Spring Data MongoDB](https://docs.spring.io/spring-data/mongodb/reference/)
- [Spring Security](https://docs.spring.io/spring-security/reference/)
- [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
- [React](https://react.dev/reference/react) e [React Router](https://reactrouter.com/)
- [Vite](https://vitejs.dev/guide/)
- [PlantUML](https://plantuml.com/pt/)
- [Template de README do professor](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md)

## Autores

Lina, estudante de Engenharia de Software da PUC Minas.

## Agradecimentos

- Engenharia de Software PUC Minas, pela estrutura acadêmica.
- Prof. Dr. João Paulo Aramuni, pelo enunciado e pelo template de documentação.

## Licença

Projeto acadêmico, desenvolvido para a disciplina DIAW na PUC Minas, para fins educacionais.
#   s i s t e m a _ m a t r i c u l a s  
 