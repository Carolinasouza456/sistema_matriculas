# Front-end do Sistema de Matrículas

React 19 + Vite 8 + react-router-dom 7, com CSS puro. Conversa com a API do back-end (veja [../docs/API.md](../docs/API.md)).

## Como rodar

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`. O back-end precisa estar rodando em `http://localhost:8080`.

Se a API estiver em outro endereço, copie `.env.example` para `.env` e mude `VITE_API_URL`.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera a pasta `dist` para produção |
| `npm run preview` | Serve a pasta `dist` localmente |

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/pages` | Uma página por tela, cada uma com seu CSS (`Login`, `aluno/`, `professor/`, `secretaria/`) |
| `src/components` | Peças reutilizáveis: modal, barra de vagas, campos, avisos |
| `src/contexts` | Usuário logado e avisos na tela |
| `src/services/api.js` | Todas as chamadas à API e o envio do token |
| `src/utils` | Formatação de datas, menus por perfil e regras do período |
| `src/styles` | Variáveis de cor e tipografia, layout e componentes globais |

## Como funciona o login

Ao entrar, o token devolvido pela API fica guardado no navegador e é enviado em todas as chamadas (`Authorization: Bearer ...`). Se a API responder 401, o usuário volta para o login. As rotas são protegidas por perfil em `RotaProtegida.jsx`.
