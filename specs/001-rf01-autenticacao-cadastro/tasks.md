---

description: "Lista de tarefas executáveis para a fundação do projeto e o RF01 (Autenticação e Cadastro)"
---

# Tasks: Fundação do Projeto + RF01 (Autenticação e Cadastro)

**Input**: Documentos de design em `/specs/001-rf01-autenticacao-cadastro/`
**Prerequisites**: `plan.md` (obrigatório), `spec.md` (obrigatório), `research.md`, `data-model.md`, `contracts/rf01-api.md`, `quickstart.md`

**Tests**: Conforme `.specify/memory/constitution.md`, testes unitários e E2E pertencem à Etapa 2. Na Etapa 1, não são geradas tarefas de suíte automatizada; a validação ocorre via `npm run typecheck`, `npm run build`, Storybook local e cenários ponta a ponta em `quickstart.md`.

**Organization**: Tarefas agrupadas por fase de fundação e pelas 5 Histórias de Usuário de `spec.md` em ordem de prioridade (`P1` → `P2`), permitindo implementação e validação independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos distintos, sem dependência de tarefa incompleta na mesma fase)
- **[Story]**: História de usuário correspondente (`US1`, `US2`, `US3`, `US4`, `US5`) — usada apenas nas fases de histórias de usuário
- Cada tarefa inclui os caminhos exatos de arquivos

## Path Conventions

- Aplicação SPA React + TypeScript única na raiz do repositório: `src/`, `.storybook/`, `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialização do projeto React + TypeScript + Vite + npm, variáveis de ambiente, estilos base e Storybook local

- [ ] T001 Inicializar o projeto React + TypeScript com Vite e npm criando `package.json` (com scripts `dev`: `vite`, `build`: `tsc -b && vite build`, `preview`: `vite preview`, `typecheck`: `tsc -b`, `storybook`: `storybook dev -p 6006` e `build-storybook`: `storybook build`), `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json` e `tsconfig.node.json` em modo estrito (`strict: true`, `noImplicitAny: true`, `noUnusedLocals: true`, `noUnusedParameters: true`)
- [ ] T002 [P] Criar `.env.example` com `VITE_API_URL=http://localhost:8080` e atualizar `.gitignore` para ignorar `.env.local`, `node_modules/`, `dist/` e `storybook-static/`
- [ ] T003 [P] Criar tokens visuais CSS em `src/styles/tokens.css` e reset/tipografia base em `src/styles/global.css`
- [ ] T004 [P] Configurar o Storybook local (`@storybook/react-vite`) em `.storybook/main.ts` e `.storybook/preview.ts` importando `src/styles/tokens.css` e `src/styles/global.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Infraestrutura central bloqueante (tipos de contrato, armazenamento do token, cliente HTTP único, store Redux Toolkit base, os 5 componentes puros de UI no Storybook e casca raiz da aplicação)

**⚠️ CRITICAL**: Nenhuma história de usuário deve iniciar antes da conclusão desta fase

- [ ] T005 [P] Definir tipos de erro normalizado e opções de requisição citando `ApiError.status`, `ApiError.mensagem` e `ApiError.campos` em `specs/001-rf01-autenticacao-cadastro/data-model.md` no arquivo `src/types/api.ts`
- [ ] T006 [P] Definir o tipo da entidade de curso citando `Curso.id` e `Curso.nome` em `specs/001-rf01-autenticacao-cadastro/data-model.md` no arquivo `src/types/curso.ts`
- [ ] T007 [P] Definir tipos de autenticação e estado global citando `PapelUsuario`, `UsuarioLogado.id`, `UsuarioLogado.nome`, `UsuarioLogado.email`, `UsuarioLogado.curso`, `UsuarioLogado.telefone`, `UsuarioLogado.fotoUrl`, `UsuarioLogado.papel`, `SessaoResposta.token`, `SessaoResposta.expiraEm`, `SessaoResposta.usuario`, `CadastroRequest.nome`, `CadastroRequest.email`, `CadastroRequest.senha`, `CadastroRequest.cursoId`, `CadastroRequest.telefone`, `LoginRequest.email`, `LoginRequest.senha`, `AuthState.usuario`, `AuthState.token`, `AuthState.expiraEm`, `AuthState.statusRestauracao`, `AuthState.statusRequisicao`, `AuthState.erro` e `AuthState.avisoSessaoExpirada` em `specs/001-rf01-autenticacao-cadastro/data-model.md` no arquivo `src/types/auth.ts`
- [ ] T008 [P] Implementar o encapsulamento de persistência do token JWT em `localStorage` (`obter`, `salvar`, `remover` sob a chave `marketplace_ifpb_token`, seguindo as mitigações de `research.md`) em `src/services/storage/tokenStorage.ts`
- [ ] T009 Implementar o cliente de API único (`apiClient`) lendo `VITE_API_URL`, anexando `Authorization: Bearer <token>` quando `autenticado: true`, suportando JSON e `FormData`, interceptando `401` em chamadas autenticadas ativas e normalizando erros via `normalizarErroApi` (retornando `ApiError.status`, `ApiError.mensagem` e `ApiError.campos` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md` e `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md`) em `src/services/api/apiClient.ts`
- [ ] T010 Criar a estrutura inicial do slice de autenticação com Redux Toolkit (`createSlice`) inicializando `AuthState.usuario`, `AuthState.token`, `AuthState.expiraEm`, `AuthState.statusRestauracao`, `AuthState.statusRequisicao`, `AuthState.erro` e `AuthState.avisoSessaoExpirada` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md`, além das ações síncronas `limparErro` e `limparAvisoSessaoExpirada`, em `src/store/slices/authSlice.ts`
- [ ] T011 Configurar a store Redux Toolkit (`configureStore`), conectar o getter de token no `apiClient` sem dependência circular e exportar `RootState`, `AppDispatch`, `useAppDispatch` e `useAppSelector` em `src/store/index.ts` e `src/store/hooks.ts`
- [ ] T012 [P] Implementar o componente puro `Button` (variantes, `disabled`, estado `loading`) com CSS Modules e stories (`Default`, `Secondary`, `Loading`, `Disabled`) conforme `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md` em `src/components/ui/Button/Button.tsx`, `src/components/ui/Button/Button.module.css` e `src/components/ui/Button/Button.stories.tsx`
- [ ] T013 [P] Implementar o componente puro `TextField` (rótulo, erro acessível via `aria-invalid`/`aria-describedby`, suporte a senha) com CSS Modules e stories (`Default`, `WithError`, `Password`, `Disabled`) conforme `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md` em `src/components/ui/TextField/TextField.tsx`, `src/components/ui/TextField/TextField.module.css` e `src/components/ui/TextField/TextField.stories.tsx`
- [ ] T014 [P] Implementar o componente puro `SelectField` (opções dinâmicas, estados `loading`, lista vazia e erro) com CSS Modules e stories (`Default`, `Loading`, `EmptyOptions`, `WithError`) conforme `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md` em `src/components/ui/SelectField/SelectField.tsx`, `src/components/ui/SelectField/SelectField.module.css` e `src/components/ui/SelectField/SelectField.stories.tsx`
- [ ] T015 [P] Implementar o componente puro `AlertMessage` (variantes `error`/`warning`/`info`/`success` e ação opcional `onRetry`) com CSS Modules e stories (`Error`, `ErrorWithRetry`, `Warning`, `Info`) conforme `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md` em `src/components/ui/AlertMessage/AlertMessage.tsx`, `src/components/ui/AlertMessage/AlertMessage.module.css` e `src/components/ui/AlertMessage/AlertMessage.stories.tsx`
- [ ] T016 [P] Implementar o componente puro `LoadingSpinner` (modos inline e `fullscreen`) com CSS Modules e stories (`Inline`, `Fullscreen`) conforme `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md` em `src/components/ui/LoadingSpinner/LoadingSpinner.tsx`, `src/components/ui/LoadingSpinner/LoadingSpinner.module.css` e `src/components/ui/LoadingSpinner/LoadingSpinner.stories.tsx`
- [ ] T017 [P] Criar os estilos compartilhados de layout para telas de autenticação em `src/pages/auth/AuthLayout.module.css`
- [ ] T018 [P] Criar a casca autenticada mínima do estudante (`StudentShell`) exibindo identificação do usuário logado e espaço para navegação/ação de saída em `src/components/layout/StudentShell.tsx` e `src/components/layout/StudentShell.module.css`
- [ ] T019 Configurar o ponto de entrada da aplicação com `Provider` do Redux, `BrowserRouter` e importações de `tokens.css` e `global.css` em `src/main.tsx` e `src/App.tsx`

**Checkpoint**: Fundação pronta — `npm run typecheck`, `npm run build` e `npm run storybook` devem compilar com os 5 componentes de UI; as histórias de usuário podem iniciar.

---

## Phase 3: User Story 1 – Cadastro de Novo Estudante (Priority: P1) 🎯 MVP

**Goal**: Permitir que um visitante com e-mail `@academico.ifpb.edu.br` carregue a lista oficial de cursos do campus, valide os dados localmente em português, conclua o cadastro via `POST /auth/cadastro` e entre automaticamente autenticado em `/vendas`.

**Independent Test**: Acessar `/cadastro` sem sessão ativa, verificar o carregamento dinâmico de `GET /cursos` (incluindo erro e lista vazia), testar rejeição de e-mail fora de `@academico.ifpb.edu.br` e campos inválidos, enviar cadastro válido e confirmar retorno `201`, persistência do token e entrada imediata autenticado em `/vendas` (além de erro claro em `409` para e-mail duplicado).

### Implementation for User Story 1

- [ ] T020 [P] [US1] Implementar validadores puros de cadastro em português citando `CadastroRequest.nome`, `CadastroRequest.email`, `CadastroRequest.senha`, `CadastroRequest.cursoId` e `CadastroRequest.telefone` em `specs/001-rf01-autenticacao-cadastro/data-model.md` (incluindo normalização de `telefone` vazio para `null`) no arquivo `src/utils/validators.ts`
- [ ] T021 [P] [US1] Implementar o serviço público `listarCursos` consumindo `GET /cursos` e retornando `Curso[]` (`Curso.id`, `Curso.nome` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md` e `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md`) em `src/services/api/cursosService.ts`
- [ ] T022 [P] [US1] Implementar o serviço público `cadastrarEstudante` consumindo `POST /auth/cadastro` com `CadastroRequest` e retornando `SessaoResposta` (`SessaoResposta.token`, `SessaoResposta.expiraEm`, `SessaoResposta.usuario` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md` e `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md`) em `src/services/api/authService.ts`
- [ ] T023 [US1] Implementar o hook local `useCursos` (fora do Redux, gerenciando `cursos`, `carregando`, `erro` e `recarregar` para a página de cadastro) utilizando `cursosService` em `src/hooks/useCursos.ts`
- [ ] T024 [US1] Adicionar o thunk `cadastrar` (`createAsyncThunk`) e seus `extraReducers` em `src/store/slices/authSlice.ts` para chamar `cadastrarEstudante`, salvar `SessaoResposta.token` em `tokenStorage` no `fulfilled` e atualizar `AuthState.usuario`, `AuthState.token`, `AuthState.expiraEm`, `AuthState.statusRequisicao` e `AuthState.erro` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md`
- [ ] T025 [US1] Implementar a página `CadastroPage` com estado local de formulário, consumo de `useCursos` (tratando carregamento, erro com tentativa novamente e lista vazia), validação local via `validators.ts`, exibição de erros gerais e `ApiError.campos` (`400`/`409`), bloqueio de envio duplicado em `loading`, redirecionamento para `/vendas` após sucesso e link para `/login` em `src/pages/auth/CadastroPage.tsx`

**Checkpoint**: User Story 1 funcional e validável de forma independente para o fluxo completo de cadastro.

---

## Phase 4: User Story 2 – Login de Estudante Cadastrado (Priority: P1)

**Goal**: Permitir que estudantes já cadastrados se autentiquem em `/login` via `POST /auth/login`, recebam feedback claro em português para campos vazios ou credenciais incorretas (`401`) e sigam para a rota protegida originalmente solicitada ou `/vendas`.

**Independent Test**: Acessar `/login` sem sessão, testar validação de campos vazios, submeter senha errada confirmando permanência em `/login` com mensagem "E-mail ou senha incorretos", submeter credenciais válidas e confirmar início da sessão e navegação ao destino correto.

### Implementation for User Story 2

- [ ] T026 [P] [US2] Adicionar validador puro de login em português citando `LoginRequest.email` e `LoginRequest.senha` em `specs/001-rf01-autenticacao-cadastro/data-model.md` ao arquivo `src/utils/validators.ts`
- [ ] T027 [P] [US2] Adicionar o serviço público `autenticarEstudante` consumindo `POST /auth/login` (`ignorarExpiracaoSessao: true`) com `LoginRequest` e retornando `SessaoResposta` conforme `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md` em `src/services/api/authService.ts`
- [ ] T028 [US2] Adicionar o thunk `entrar` (`createAsyncThunk`) e seus `extraReducers` em `src/store/slices/authSlice.ts` para chamar `autenticarEstudante`, salvar `SessaoResposta.token` em `tokenStorage`, preencher `AuthState.usuario`, `AuthState.token` e `AuthState.expiraEm`, limpar `AuthState.avisoSessaoExpirada` e registrar erro em português em `AuthState.erro` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md`
- [ ] T029 [US2] Implementar a página `LoginPage` com estado local de formulário, exibição de `AuthState.avisoSessaoExpirada` via `AlertMessage`, validação local via `validators.ts`, bloqueio de envios duplicados em `loading`, mensagem de erro clara em `401`, navegação pós-login para `location.state.from` (ou `/vendas`) e link para `/cadastro` em `src/pages/auth/LoginPage.tsx`

**Checkpoint**: User Stories 1 e 2 funcionais e testáveis de forma independente.

---

## Phase 5: User Story 3 – Proteção de Acesso e Redirecionamento de Rotas (Priority: P1)

**Goal**: Garantir isolamento total entre rotas públicas (`/login`, `/cadastro`, `/admin/login`), rotas protegidas de estudante (incluindo todas as rotas futuras da Etapa 1 com página provisória "em construção"), rotas `/admin/*` e rota curinga `*` ("Página não encontrada").

**Independent Test**: Sem sessão ativa, testar acesso direto a `/`, `/vendas`, `/doacoes`, `/anuncios/novo`, `/anuncios/1`, `/anuncios/1/editar`, `/perfil`, `/perfil/editar` e `/usuarios/1` (todas devem redirecionar para `/login` preservando o endereço original, sem cair em "Página não encontrada"); testar `/admin` e `/admin/relatorios` (redirecionam para `/admin/login`); testar `/rota-inexistente` ("Página não encontrada"); e, com sessão ativa, confirmar redirecionamento de `/login` e `/cadastro` para `/vendas`.

### Implementation for User Story 3

- [ ] T030 [P] [US3] Implementar o guarda `ProtectedStudentRoute` observando `AuthState.statusRestauracao` (`LoadingSpinner` fullscreen enquanto `'loading'`), bloqueando acesso sem `AuthState.usuario`/`AuthState.token` e redirecionando para `/login` com `state: { from: location.pathname + location.search }` em `src/routes/ProtectedStudentRoute.tsx`
- [ ] T031 [P] [US3] Implementar o guarda `ProtectedAdminRoute` observando `AuthState.statusRestauracao` e redirecionando qualquer acesso sem sessão administrativa (ou sem `UsuarioLogado.papel === 'administrador'` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md`) em `/admin` e `/admin/*` para `/admin/login` em `src/routes/ProtectedAdminRoute.tsx`
- [ ] T032 [P] [US3] Implementar o guarda `PublicOnlyRoute` observando `AuthState.statusRestauracao` e redirecionando estudantes já autenticados que acessarem `/login` ou `/cadastro` automaticamente para `/vendas` em `src/routes/PublicOnlyRoute.tsx`
- [ ] T033 [P] [US3] Criar a tela pública reservada `AdminLoginPlaceholderPage` em português informando que o acesso administrativo estará disponível na Etapa 2 em `src/pages/admin/AdminLoginPlaceholderPage.tsx` e `src/pages/admin/AdminLoginPlaceholderPage.module.css`
- [ ] T034 [P] [US3] Criar a página provisória reutilizável `EmConstrucaoPage` ("Em construção", parametrizada por título) para as rotas futuras da Etapa 1 em `src/pages/EmConstrucaoPage.tsx` e `src/pages/EmConstrucaoPage.module.css`
- [ ] T035 [P] [US3] Criar a tela provisória autenticada `VendasPlaceholderPage` (destino padrão pós-login/cadastro no RF01) em `src/pages/vendas/VendasPlaceholderPage.tsx` e a tela `NotFoundPage` ("Página não encontrada") em `src/pages/NotFoundPage.tsx`
- [ ] T036 [US3] Implementar o mapa completo de rotas no `AppRouter` (`PublicOnlyRoute` para `/login` e `/cadastro`; rota pública `/admin/login`; `ProtectedStudentRoute` + `StudentShell` para `/` → `/vendas`, `/vendas` e explicitamente cada rota futura da Etapa 1 `/doacoes`, `/anuncios/novo`, `/anuncios/:id`, `/anuncios/:id/editar`, `/perfil`, `/perfil/editar` e `/usuarios/:id` apontando para `EmConstrucaoPage`; `ProtectedAdminRoute` para `/admin` e `/admin/*`; e `*` para `NotFoundPage`) em `src/routes/AppRouter.tsx` e integrá-lo em `src/App.tsx`

**Checkpoint**: Todas as histórias P1 (US1, US2, US3) integradas com proteção completa de rotas e redirecionamentos.

---

## Phase 6: User Story 4 – Manutenção e Restauração da Sessão (Priority: P2)

**Goal**: Restaurar automaticamente a sessão do estudante ao recarregar a página usando `GET /usuarios/eu` com o token persistido (exibindo carregamento sem expor tela protegida nem redirecionar antes da validação) e tratar expiração em uso ativo (`401`) encerrando a sessão e redirecionando para `/login` com aviso claro e endereço preservado.

**Independent Test**: Com usuário autenticado em `/vendas` ou `/anuncios/42`, pressionar `F5` e verificar carregamento seguido de permanência na rota com dados restaurados; invalidar o token salvo no `localStorage` e verificar redirecionamento limpo para `/login` no reload e redirecionamento imediato com aviso de sessão expirada em chamada autenticada durante uso ativo.

### Implementation for User Story 4

- [ ] T037 [US4] Adicionar o serviço autenticado `obterUsuarioAtual` consumindo `GET /usuarios/eu` (`autenticado: true`, `ignorarExpiracaoSessao: true`) e retornando `UsuarioLogado` (`UsuarioLogado.id`, `UsuarioLogado.nome`, `UsuarioLogado.email`, `UsuarioLogado.curso`, `UsuarioLogado.telefone`, `UsuarioLogado.fotoUrl`, `UsuarioLogado.papel` conforme `specs/001-rf01-autenticacao-cadastro/data-model.md` e `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md`) em `src/services/api/authService.ts`
- [ ] T038 [US4] Adicionar o thunk `restaurarSessao` (`createAsyncThunk`) e o reducer `sessaoExpiradaEmUsoAtivo` em `src/store/slices/authSlice.ts`, controlando `AuthState.statusRestauracao` (`'loading'` inicial quando houver token salvo em `tokenStorage`), restaurando `AuthState.usuario`/`AuthState.token` em `200`, removendo o token salvo em `401` e definindo `AuthState.avisoSessaoExpirada` na expiração durante uso ativo conforme `specs/001-rf01-autenticacao-cadastro/data-model.md`
- [ ] T039 [US4] Conectar o callback `onSessaoExpirada` do `apiClient` ao dispatch de `sessaoExpiradaEmUsoAtivo` em `src/store/index.ts` e disparar `restaurarSessao()` na inicialização raiz em `src/App.tsx` garantindo que nenhuma tela protegida renderize nem redirecione antes do término da validação

**Checkpoint**: Sessão persistente entre recarregamentos e tratamento de expiração em uso ativo completos.

---

## Phase 7: User Story 5 – Logout (Encerramento de Sessão) (Priority: P2)

**Goal**: Permitir que o estudante autenticado encerre sua sessão a qualquer momento a partir da interface autenticada, removendo o token persistido, limpando o estado global `auth` e redirecionando para `/login`.

**Independent Test**: Estando autenticado em `/vendas` ou em qualquer página provisória protegida, clicar em "Sair", confirmar redirecionamento imediato para `/login`, limpeza da chave `marketplace_ifpb_token` no `localStorage` e bloqueio de acesso ao recarregar ou tentar abrir `/vendas` novamente.

### Implementation for User Story 5

- [ ] T040 [US5] Adicionar o thunk `sair` (`createAsyncThunk`) e seus `extraReducers` em `src/store/slices/authSlice.ts` para remover o token via `tokenStorage.remover()` e limpar `AuthState.usuario`, `AuthState.token`, `AuthState.expiraEm`, `AuthState.erro` e `AuthState.avisoSessaoExpirada` sem requisição à API conforme `specs/001-rf01-autenticacao-cadastro/contracts/rf01-api.md`
- [ ] T041 [US5] Conectar o botão **Sair** em `src/components/layout/StudentShell.tsx` (utilizando `Button` e despachando `sair()` com redirecionamento para `/login`) e exibir resumo mínimo da sessão em `src/pages/vendas/VendasPlaceholderPage.tsx`

**Checkpoint**: Todas as 5 histórias de usuário do RF01 completas e testáveis independentemente.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Verificação das duas pendências contratuais contra a API local do professor, build estrito e validação ponta a ponta

- [ ] T042 [P] Verificar a Pendência 1 (CORS em `http://localhost:8080` a partir de `http://localhost:5173`) conforme `specs/001-rf01-autenticacao-cadastro/quickstart.md` e, caso bloqueado, configurar proxy de desenvolvimento `/api` → `http://localhost:8080` em `vite.config.ts` mantendo `src/services/api/apiClient.ts` inalterado
- [ ] T043 [P] Verificar a Pendência 2 (corpos JSON reais de `400`, `401`, `409` e retorno `200` de `GET /usuarios/eu`) contra a API local conforme `specs/001-rf01-autenticacao-cadastro/quickstart.md`, ajustando exclusivamente `normalizarErroApi` em `src/services/api/apiClient.ts` se algum campo divergir
- [ ] T044 Executar `npm run typecheck`, `npm run build`, `npm run build-storybook` (e `npm run storybook` localmente) e validar todos os cenários A–F de `specs/001-rf01-autenticacao-cadastro/quickstart.md` garantindo zero erros de TypeScript estrito, zero usos injustificados de `any` e 100% da interface em português

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências — inicia imediatamente.
- **Foundational (Phase 2)**: Depende da Phase 1 — **BLOQUEIA** todas as histórias de usuário (Phases 3–7).
- **User Stories (Phases 3–7)**: Todas dependem da Phase 2:
  - **US1 (P1 — Cadastro)**, **US2 (P1 — Login)** e **US3 (P1 — Proteção de Rotas)** podem ser executadas em sequência de prioridade (`US1 → US2 → US3`) ou parcialmente em paralelo após a Phase 2 (observando arquivos compartilhados: `validators.ts`, `authService.ts`, `authSlice.ts`).
  - **US4 (P2 — Restauração e Expiração)** integra-se diretamente aos guardas da US3 (`statusRestauracao`), a `authService.ts`, `authSlice.ts`, `store/index.ts` e `App.tsx`.
  - **US5 (P2 — Logout)** integra-se ao `StudentShell.tsx` (Phase 2) e a `authSlice.ts`.
- **Polish (Phase 8)**: Depende da conclusão das histórias desejadas (Phases 3–7) e da API local em execução.

### User Story Dependencies

- **US1 (P1)**: Depende apenas da Phase 2 (`T001`–`T019`). Entregável como MVP inicial.
- **US2 (P1)**: Depende da Phase 2 (`T001`–`T019`); compartilha `validators.ts`, `authService.ts` e `authSlice.ts` com US1.
- **US3 (P1)**: Depende da Phase 2 (`T001`–`T019`) e integra `CadastroPage` (US1) e `LoginPage` (US2) em `AppRouter.tsx` (`T036`).
- **US4 (P2)**: Depende da Phase 2 e de US3 (`T030`–`T032`, `T036`) para validar a espera de carregamento nas guardas e o redirecionamento na expiração.
- **US5 (P2)**: Depende da Phase 2 (`T018`) e de US3 (`T036`) para navegação pós-logout até `/login`.

### Parallel Opportunities

- **Phase 1**: `T002`, `T003` e `T004` em paralelo após `T001`.
- **Phase 2**:
  - Grupo A (tipos e storage): `T005`, `T006`, `T007`, `T008` em paralelo.
  - Grupo B (componentes UI + Storybook + layouts): `T012`, `T013`, `T014`, `T015`, `T016`, `T017`, `T018` em paralelo.
- **Phase 3 (US1)**: `T020`, `T021` e `T022` em paralelo; depois `T023` e `T024` em paralelo; por fim `T025`.
- **Phase 4 (US2)**: `T026` e `T027` em paralelo; depois `T028`; por fim `T029`.
- **Phase 5 (US3)**: `T030`, `T031`, `T032`, `T033`, `T034` e `T035` todos em paralelo; por fim `T036`.
- **Phase 8**: `T042` e `T043` em paralelo antes de `T044`.

---

## Parallel Examples

### Parallel Example: Foundational UI + Storybook (Phase 2)

```text
Task: "T012 [P] Button + Button.module.css + Button.stories.tsx"
Task: "T013 [P] TextField + TextField.module.css + TextField.stories.tsx"
Task: "T014 [P] SelectField + SelectField.module.css + SelectField.stories.tsx"
Task: "T015 [P] AlertMessage + AlertMessage.module.css + AlertMessage.stories.tsx"
Task: "T016 [P] LoadingSpinner + LoadingSpinner.module.css + LoadingSpinner.stories.tsx"
```

### Parallel Example: User Story 1 (Phase 3)

```text
Task: "T020 [P] [US1] Validadores de cadastro em src/utils/validators.ts"
Task: "T021 [P] [US1] cursosService (GET /cursos) em src/services/api/cursosService.ts"
Task: "T022 [P] [US1] authService (POST /auth/cadastro) em src/services/api/authService.ts"
```

### Parallel Example: User Story 3 (Phase 5)

```text
Task: "T030 [P] [US3] ProtectedStudentRoute em src/routes/ProtectedStudentRoute.tsx"
Task: "T031 [P] [US3] ProtectedAdminRoute em src/routes/ProtectedAdminRoute.tsx"
Task: "T032 [P] [US3] PublicOnlyRoute em src/routes/PublicOnlyRoute.tsx"
Task: "T033 [P] [US3] AdminLoginPlaceholderPage em src/pages/admin/AdminLoginPlaceholderPage.tsx"
Task: "T034 [P] [US3] EmConstrucaoPage em src/pages/EmConstrucaoPage.tsx"
Task: "T035 [P] [US3] VendasPlaceholderPage e NotFoundPage em src/pages/"
```

---

## Implementation Strategy

### MVP First (Fundação + US1)
1. Completar **Phase 1 (Setup)** (`T001`–`T004`).
2. Completar **Phase 2 (Foundational)** (`T005`–`T019`) — valida Storybook e build estrito.
3. Completar **Phase 3 (US1 — Cadastro)** (`T020`–`T025`).
4. **PARAR e VALIDAR**: testar cadastro completo contra `http://localhost:8080` (já verifica CORS e erros `400`/`409` antecipadamente).

### Incremental Delivery (RF01 Completo)
1. Setup + Foundational → Fundação pronta com Storybook.
2. US1 (Cadastro) → Estudante cria conta e já entra autenticado.
3. US2 (Login) → Estudante cadastrado entra na plataforma.
4. US3 (Proteção de Rotas) → Isolamento de rotas de estudante, rotas futuras "em construção", `/admin/*` e `*`.
5. US4 (Restauração e Expiração de Sessão) → Persistência ao recarregar via `GET /usuarios/eu` e tratamento de `401` em uso ativo.
6. US5 (Logout) → Encerramento seguro da sessão pelo cabeçalho autenticado.
7. Polish (`T042`–`T044`) → Verificação final das pendências (CORS, payloads reais de erro), `npm run typecheck`, `npm run build` e roteiro completo de `quickstart.md`.

---

## Notes

- Tarefas `[P]` operam em arquivos distintos e podem ser executadas em paralelo.
- Todo componente de UI em `src/components/ui/` deve permanecer livre de chamadas à API e de dependência direta do Redux.
- A lista de cursos (`useCursos`) e os valores/erros locais dos formulários devem permanecer **fora do Redux**.
- Nenhuma biblioteca de componentes pronta pode ser instalada; estilos usam exclusivamente CSS Modules + `tokens.css`.
- Em caso de necessidade de migração de Redux Toolkit para Redux puro, apenas `src/store/` (`index.ts` e `slices/authSlice.ts`) precisa ser alterado.
