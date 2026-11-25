# Plano Técnico de Implementação: Fundação do Projeto + RF01 (Autenticação e Cadastro)

**Branch**: `001-rf01-autenticacao-cadastro` | **Date**: 2026-11-24 | **Spec**: [spec.md](spec.md)

**Input**: Especificação do RF01 em [spec.md](spec.md), constituição do projeto em [.specify/memory/constitution.md](../../.specify/memory/constitution.md), contrato em [docs/open-api.json](../../docs/open-api.json), decisões do backend em [docs/backend.md](../../docs/backend.md), schema em [docs/api/V1__schema.sql](../../docs/api/V1__schema.sql), escopo da Etapa 1 em [docs/etapa-1.md](../../docs/etapa-1.md) e mapa de rotas/perfis em [docs/requisitos.md](../../docs/requisitos.md).

---

## Summary

Este plano estabelece a **fundação completa da aplicação frontend** (primeiro feature do repositório) e o desenho técnico do **RF01 – Autenticação e Cadastro** do Marketplace IFPB Cajazeiras.

A fundação cria o projeto React + TypeScript estrito com Vite e npm, estilização própria com CSS Modules (sem biblioteca de componentes pronta), estrutura de pastas preparada para evolução cumulativa das Etapas 1 a 3, roteamento e proteção de rotas com React Router, store Redux com Redux Toolkit (`@reduxjs/toolkit`) e thunks, cliente HTTP único orientado por `VITE_API_URL` (`http://localhost:8080`) com injeção automática de `Authorization: Bearer <token>`, e Storybook local para documentação dos componentes de UI.

No RF01, apenas o estado de autenticação (`usuario`, `token`, `expiraEm`, status de restauração/requisição, erro e aviso de expiração) reside no Redux, com thunks para `cadastrar`, `entrar`, `restaurarSessao` (`GET /usuarios/eu`) e `sair`. A lista dinâmica de cursos (`GET /cursos`) e os valores/validações de formulário permanecem em estado local das páginas. As pendências externas de **CORS** e do **formato real das respostas de erro (`400`, `401`, `409`)** ficam isoladas no cliente de API para verificação contra o backend local na implementação.

---

## Technical Context

**Language/Version**: TypeScript (modo `strict: true`, proibido `any` sem justificativa) + React (ambiente verificado com Node `v24.0.2` e npm `11.3.0`)
**Primary Dependencies**: `react`, `react-dom`, `react-router-dom`, `@reduxjs/toolkit` (decisão da equipe; inclui thunks), `react-redux`, `vite`, `@vitejs/plugin-react`, `@storybook/react-vite`
**Storage**: `localStorage` no navegador para persistência do token JWT entre recarregamentos (encapsulado em `tokenStorage.ts`, com trade-off de segurança XSS documentado em [research.md](research.md#5-persistência-da-sessão-e-trade-off-de-segurança-do-token))
**Testing**: Na Etapa 1, validação via checagem de tipos (`npm run typecheck`), build de produção (`npm run build`), Storybook local (`npm run storybook`) e roteiro de verificação ponta a ponta em [quickstart.md](quickstart.md); testes unitários e E2E pertencem à Etapa 2 conforme a constituição
**Target Platform**: Navegadores web modernos (SPA client-side)
**Project Type**: Aplicação web somente frontend (React + TypeScript)
**Performance Goals**: Feedback instantâneo nas validações locais de formulário; restauração inicial da sessão via `GET /usuarios/eu` sem flash de conteúdo protegido e sem redirecionamento prematuro
**Constraints**:
- Apenas 4 endpoints do contrato para o RF01: `POST /auth/cadastro`, `POST /auth/login`, `GET /cursos` e `GET /usuarios/eu`
- UI própria com CSS Modules, zero bibliotecas de componentes prontas
- Interface e mensagens 100% em português
- Sem uso de `any` sem justificativa; tratamento explícito de carregamento, erro e lista vazia
- Respeitar decisões do `/speckit-clarify` sobre `/admin/*` e `/admin/login`, destino pós-login e expiração em uso ativo

**Scale/Scope**: Fundação do projeto + RF01 (telas `/login`, `/cadastro`, `/admin/login` reservada e `*` não encontrada + casca protegida mínima em `/vendas` e página provisória "em construção" registrada em todas as rotas futuras da Etapa 1; 5 componentes de UI documentados no Storybook)

---

## Constitution Check

*GATE: Verificação pré-design e pós-design em conformidade com [.specify/memory/constitution.md](../../.specify/memory/constitution.md).*

| Princípio / Regra | Verificação Pré-Design e Pós-Design | Status |
| --- | --- | --- |
| **I. Natureza Frontend-Only** | Projeto exclusivamente React web frontend na raiz; backend do professor em `http://localhost:8080` não é modificado nem incluído no código-fonte | PASS |
| **II. Stack Obrigatória e UI Própria** | React + TypeScript, React Router, Redux com thunks (Redux Toolkit), CSS Modules próprios sem biblioteca de UI pronta, Storybook local para componentes de UI | PASS |
| **III. Gestão de Estado e Chamadas à API** | Apenas estado `auth` no Redux com thunks (`cadastrar`, `entrar`, `restaurarSessao`, `sair`); lista de cursos em `useCursos()` na página `/cadastro`; dados de formulários em estado local | PASS |
| **IV. Backend como Contrato** | Usa apenas endpoints, campos e regras presentes em `docs/open-api.json`, `docs/backend.md` e `docs/api/V1__schema.sql`; cursos obtidos dinamicamente via `GET /cursos`; nenhuma invenção de endpoints/campos; pendências marcadas sem presunção | PASS |
| **V. Controle de Acesso e Rotas** | Rotas de estudante e `/admin` separadas; apenas `/login`, `/cadastro` e `/admin/login` públicas; redirecionamentos por sessão/perfil; persistência de token entre recarregamentos; cadastro restrito a `@academico.ifpb.edu.br` | PASS |
| **Escopo por Etapa** | Entrega apenas fundação + RF01 (sem implementar RF02–RF04 nem funcionalidades das Etapas 2 e 3), mantendo estrutura preparada para evolução cumulativa | PASS |
| **Qualidade** | `tsconfig` em modo `strict`, proibição de `any`, tratamento de carregamento/erro/lista vazia, componentes de UI sem lógica de API, textos em português | PASS |

---

## Fundação do Projeto (Primeiro Feature)

Como este é o primeiro feature do repositório, a implementação do RF01 deve construir a fundação reutilizável por todas as etapas seguintes:

### 1. Inicialização do Projeto React + TypeScript + Vite + npm
- Criar `package.json` na raiz do repositório com scripts padrão: `dev` (`vite`), `build` (`tsc -b && vite build`), `preview` (`vite preview`), `typecheck` (`tsc -b`), `storybook` (`storybook dev -p 6006`) e `build-storybook` (`storybook build`).
- Configurar `tsconfig.json` (referenciando `tsconfig.app.json` e `tsconfig.node.json`) com `"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true` e `"noImplicitAny": true`.
- Configurar `.env.example` versionado no Git com `VITE_API_URL=http://localhost:8080` e `.env.local` (ignorado no `.gitignore`) para uso local.
- Configurar `src/styles/tokens.css` (paleta, espaçamento, tipografia, bordas e estados semânticos de erro/aviso/sucesso) e `src/styles/global.css` importado em `src/main.tsx`.

### 2. Estrutura de Pastas (Preparada para Etapas 1, 2 e 3)
- `src/components/ui/`: componentes puros de UI próprios (`Button`, `TextField`, `SelectField`, `AlertMessage`, `LoadingSpinner`), cada um com seu `*.tsx`, `*.module.css` e `*.stories.tsx`.
- `src/components/layout/`: casca autenticada mínima (ex.: cabeçalho com nome do estudante logado e botão **Sair** para validar logout em `/vendas` antes da chegada dos RFs 02–04).
- `src/hooks/`: hooks reutilizáveis de página/formulário (no RF01: `useCursos.ts` para busca local de cursos).
- `src/pages/`: páginas organizadas por domínio (`auth/LoginPage`, `auth/CadastroPage`, `admin/AdminLoginPlaceholderPage`, `vendas/VendasPlaceholderPage`, `EmConstrucaoPage` para as rotas futuras da Etapa 1, e `NotFoundPage`).
- `src/routes/`: configuração central do React Router e guardas de proteção (`AppRouter.tsx`, `ProtectedStudentRoute.tsx`, `ProtectedAdminRoute.tsx`, `PublicOnlyRoute.tsx`).
- `src/services/`:
  - `api/apiClient.ts`: cliente HTTP único e normalização de erros.
  - `api/authService.ts` e `api/cursosService.ts`: chamadas tipadas aos 4 endpoints do RF01.
  - `storage/tokenStorage.ts`: encapsulamento único de leitura/gravação/remoção do token.
- `src/store/`:
  - `index.ts`: `configureStore`, tipos `RootState` e `AppDispatch`, injeção das callbacks de token/expiração no `apiClient` (evitando dependência circular).
  - `hooks.ts`: `useAppDispatch` e `useAppSelector` tipados.
  - `slices/authSlice.ts`: estado global de autenticação e os 4 thunks.
- `src/types/`: contratos TypeScript compartilhados (`api.ts`, `auth.ts`, `curso.ts`).
- `src/utils/`: validadores puros (domínio `@academico.ifpb.edu.br`, tamanho de nome/senha, regex de telefone).

### 3. Rotas com React Router e Proteção de Rotas
- Mapa de rotas preparado na fundação (cobrindo Etapa 1 e proteção de `/admin`):
  - **Rotas públicas (`PublicOnlyRoute` para estudante)**:
    - `/login` → redireciona para `/vendas` se o estudante já estiver autenticado (`FR-012`).
    - `/cadastro` → redireciona para `/vendas` se o estudante já estiver autenticado (`FR-012`).
    - `/admin/login` → rota pública reservada exibindo tela informativa em português comunicando que o acesso administrativo estará disponível na Etapa 2 (`FR-011`).
  - **Rotas protegidas de estudante (`ProtectedStudentRoute`)**:
    - `/` → redireciona para `/vendas` quando autenticado (ou `/login` se visitante).
    - `/vendas` → `VendasPlaceholderPage` dentro de `StudentShell` (exibindo identificação do estudante logado e ação de logout; será substituída pela tela completa no RF04).
    - **Rotas futuras da Etapa 1 explicitamente registradas no `AppRouter` dentro de `ProtectedStudentRoute` + `StudentShell`**, cada uma apontando para a página provisória `EmConstrucaoPage` ("Em construção"), para que acessos sem sessão redirecionem para `/login` (preservando `location.pathname + location.search` em `state.from`) em vez de cair na rota curinga `*` ("Página não encontrada"):
      - `/doacoes` → `<EmConstrucaoPage titulo="Doações" />`
      - `/anuncios/novo` → `<EmConstrucaoPage titulo="Novo anúncio" />`
      - `/anuncios/:id` → `<EmConstrucaoPage titulo="Detalhe do anúncio" />`
      - `/anuncios/:id/editar` → `<EmConstrucaoPage titulo="Editar anúncio" />`
      - `/perfil` → `<EmConstrucaoPage titulo="Meu perfil" />`
      - `/perfil/editar` → `<EmConstrucaoPage titulo="Editar perfil" />`
      - `/usuarios/:id` → `<EmConstrucaoPage titulo="Perfil do estudante" />`
  - **Rotas administrativas (`ProtectedAdminRoute`)**:
    - `/admin` e `/admin/*` (exceto `/admin/login`) → sem sessão (ou sem papel `'administrador'` na Etapa 1), redirecionam automaticamente para `/admin/login` (`FR-011`).
  - **Fallback**:
    - `*` → `NotFoundPage` ("Página não encontrada") acessível a qualquer perfil.
- **Bloqueio durante restauração da sessão**: `ProtectedStudentRoute`, `ProtectedAdminRoute` e `PublicOnlyRoute` observam `statusRestauracao` no Redux. Enquanto `statusRestauracao === 'loading'`, exibem `LoadingSpinner` em tela cheia e **não** renderizam conteúdo protegido nem disparam redirecionamentos prematuros (`FR-013`).

### 4. Store Redux com Thunks
- **Decisão da equipe**: A equipe adota **Redux Toolkit (`@reduxjs/toolkit`)** com `configureStore`, `createSlice` e `createAsyncThunk` por ser a forma oficial recomendada de usar Redux e já incluir os thunks nativamente com tipagem estrita. Caso o professor exija Redux puro (`redux` + `redux-thunk`), a migração fica restrita à pasta `src/store/` (`index.ts` e `slices/authSlice.ts`), sem impacto nos componentes, páginas ou serviços.

- **`authSlice`** (`src/store/slices/authSlice.ts`):
  - Estado: `usuario`, `token`, `expiraEm`, `statusRestauracao`, `statusRequisicao`, `erro`, `avisoSessaoExpirada`.
  - Thunks:
    1. `restaurarSessao`: lê token em `tokenStorage`. Se ausente, encerra sem chamar a API (`usuario = null`, `token = null`). Se presente, chama `GET /usuarios/eu` com `Authorization: Bearer <token>` (`ignorarExpiracaoSessao: true` no boot para não disparar aviso de sessão expirada ao abrir o app pela manhã). Em `200`, preenche `usuario` e mantém `token`; em `401`, limpa `tokenStorage` e reseta sessão.
    2. `cadastrar`: chama `POST /auth/cadastro` com `CadastroRequest`; em `201`, recebe `SessaoResposta` (`token`, `expiraEm`, `usuario`), persiste `token` em `tokenStorage`, preenche `auth` no Redux e deixa a pessoa já logada (`FR-006`). Em `400`/`409`/erro, grava `ApiError` em `erro`.
    3. `entrar`: chama `POST /auth/login` com `LoginRequest` (`ignorarExpiracaoSessao: true`, pois `401` aqui significa credencial inválida); em `200`, persiste `token`, preenche `auth` e limpa `avisoSessaoExpirada`. Em `401`, grava erro claro ("E-mail ou senha incorretos.").
    4. `sair`: remove token de `tokenStorage`, reseta `usuario`, `token`, `expiraEm` e `erro` no estado `auth` (ação síncrona/thunk de limpeza local, pois não existe endpoint de logout na API).
  - Reducer `sessaoExpiradaEmUsoAtivo`: chamado pelo callback `onSessaoExpirada` do `apiClient` quando uma requisição autenticada durante o uso ativo recebe `401` (`FR-015`). Remove o token de `tokenStorage`, limpa `usuario`/`token`/`expiraEm` e define `avisoSessaoExpirada = 'Sua sessão expirou. Faça login novamente.'`, fazendo `ProtectedStudentRoute` redirecionar imediatamente para `/login` preservando a rota atual em `state.from`.

### 5. Cliente de API Único (`src/services/api/apiClient.ts`)
- Instância única configurada com `baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'`.
- Responsável por:
  1. Anexar `Authorization: Bearer <token>` automaticamente quando `autenticado: true`.
  2. Enviar e interpretar JSON (e suportar `FormData` sem sobrescrever `Content-Type` para futuras features RF02/RF03).
  3. Interceptar `401` em chamadas autenticadas ativas para disparar `onSessaoExpirada`.
  4. Normalizar qualquer erro HTTP/rede por meio de `normalizarErroApi(status, payload)` (ver Seção de Pendências).

### 6. Storybook Configurado (`@storybook/react-vite`)
- Configurado localmente em `.storybook/main.ts` e `.storybook/preview.ts` (importando `src/styles/tokens.css` e `src/styles/global.css` para que os componentes tenham a mesma aparência da aplicação).
- Documenta **exclusivamente** os 5 componentes de UI usados no RF01:
  - `Button` (incluindo estado `loading` e `disabled`)
  - `TextField` (incluindo exibição de erro por campo e tipo `password`)
  - `SelectField` (incluindo estados `loading`, lista vazia e erro)
  - `AlertMessage` (mensagens de erro com botão opcional de tentar novamente, aviso e informação)
  - `LoadingSpinner` (indicador inline e fullscreen para restauração de sessão)
- Features futuras (RF02, RF03, RF04...) acrescentarão apenas os seus próprios componentes ao Storybook.

---

## Arquitetura do RF01 e Fluxos Principais

1. **Inicialização e Restauração da Sessão (`App.tsx` + `authSlice`)**:
   - No mount raiz (`App`), antes de liberar rotas protegidas ou redirecionar de rotas públicas, se houver token em `tokenStorage`, `restaurarSessao()` é despachado imediatamente (ou inicializado via estado inicial `'loading'` quando `tokenStorage.obter()` não é nulo, evitando qualquer renderização intermediária antes do dispatch).
   - Enquanto `statusRestauracao === 'loading'`, os guardas renderizam apenas `<LoadingSpinner fullscreen label="Verificando sessão..." />`.
2. **Cadastro (`CadastroPage.tsx`)**:
   - Ao montar, `useCursos()` chama `GET /cursos` (sem Redux) e gerencia `carregando`, `erro` e lista vazia com botão de "Tentar novamente" via `AlertMessage`.
   - O formulário mantém em estado local `nome`, `email`, `senha`, `cursoId` e `telefone` (opcional).
   - Validação local antes do envio em português:
     - `nome`: obrigatório, até 100 caracteres.
     - `email`: obrigatório, formato válido e domínio `@academico.ifpb.edu.br` (case-insensitive).
     - `senha`: obrigatória, 6 a 72 caracteres.
     - `cursoId`: obrigatório, selecionado da lista vinda da API.
     - `telefone`: opcional; se preenchido, 8 a 20 caracteres compatíveis com `^[0-9()+\-\s]{8,20}$`.
   - Ao submeter válido, despacha `cadastrar(...)`. Se `POST /auth/cadastro` retornar `400` ou `409`, exibe erros nos campos (quando `ApiError.campos` existir) e/ou `AlertMessage` geral. Se retornar `201`, entra já logado e `PublicOnlyRoute` (ou navegação explícita) leva para `/vendas`.
3. **Login (`LoginPage.tsx`)**:
   - Exibe `avisoSessaoExpirada` via `AlertMessage` caso tenha vindo de uma expiração em uso ativo (`FR-015`).
   - Estado local para `email` e `senha`, validando preenchimento obrigatório em português antes de despachar `entrar(...)`.
   - Em `200`, redireciona para `location.state?.from` (preservando rota e query string) ou `/vendas` por padrão (`FR-012`).
   - Em `401`, permanece em `/login` e exibe mensagem clara em português ("E-mail ou senha incorretos.").
4. **Persistência do Token e Trade-off**:
   - O JWT é salvo em `localStorage` via `tokenStorage.ts`. Conforme detalhado em [research.md](research.md#5-persistência-da-sessão-e-trade-off-de-segurança-do-token), esse armazenamento sobrevive ao recarregamento e a novas abas, porém é vulnerável a XSS; por isso fica isolado em um único arquivo e protegido por zero HTML bruto, TypeScript estrito e remoção imediata no logout e no `401`.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-rf01-autenticacao-cadastro/
├── plan.md              # Este arquivo (/speckit-plan)
├── research.md          # Fase 0: decisões técnicas, trade-offs e pendências
├── data-model.md        # Fase 1: DTOs, estado Redux/local e transições
├── quickstart.md        # Fase 1: roteiro de verificação contra API local e Storybook
├── contracts/
│   └── rf01-api.md      # Fase 1: contrato HTTP dos 4 endpoints + apiClient + UI props
├── checklists/
│   └── requirements.md  # Checklist da especificação (16/16 aprovado)
└── spec.md              # Especificação clarificada do RF01
```

### Source Code (repository root)

```text
.storybook/
├── main.ts
└── preview.ts

src/
├── components/
│   ├── layout/
│   │   ├── StudentShell.tsx
│   │   └── StudentShell.module.css
│   └── ui/
│       ├── AlertMessage/
│       │   ├── AlertMessage.tsx
│       │   ├── AlertMessage.module.css
│       │   └── AlertMessage.stories.tsx
│       ├── Button/
│       │   ├── Button.tsx
│       │   ├── Button.module.css
│       │   └── Button.stories.tsx
│       ├── LoadingSpinner/
│       │   ├── LoadingSpinner.tsx
│       │   ├── LoadingSpinner.module.css
│       │   └── LoadingSpinner.stories.tsx
│       ├── SelectField/
│       │   ├── SelectField.tsx
│       │   ├── SelectField.module.css
│       │   └── SelectField.stories.tsx
│       └── TextField/
│           ├── TextField.tsx
│           ├── TextField.module.css
│           └── TextField.stories.tsx
├── hooks/
│   └── useCursos.ts
├── pages/
│   ├── EmConstrucaoPage.tsx              # Página provisória "em construção" para as rotas futuras da Etapa 1
│   ├── EmConstrucaoPage.module.css
│   ├── NotFoundPage.tsx
│   ├── admin/
│   │   ├── AdminLoginPlaceholderPage.tsx
│   │   └── AdminLoginPlaceholderPage.module.css
│   ├── auth/
│   │   ├── AuthLayout.module.css
│   │   ├── CadastroPage.tsx
│   │   └── LoginPage.tsx
│   └── vendas/
│       └── VendasPlaceholderPage.tsx
├── routes/
│   ├── AppRouter.tsx                     # Registra rotas públicas, /admin/* e todas as rotas futuras da Etapa 1 com EmConstrucaoPage sob ProtectedStudentRoute
│   ├── ProtectedAdminRoute.tsx
│   ├── ProtectedStudentRoute.tsx
│   └── PublicOnlyRoute.tsx
├── services/
│   ├── api/
│   │   ├── apiClient.ts
│   │   ├── authService.ts
│   │   └── cursosService.ts
│   └── storage/
│       └── tokenStorage.ts
├── store/
│   ├── hooks.ts
│   ├── index.ts
│   └── slices/
│       └── authSlice.ts
├── styles/
│   ├── global.css
│   └── tokens.css
├── types/
│   ├── api.ts
│   ├── auth.ts
│   └── curso.ts
├── utils/
│   └── validators.ts
├── App.tsx
└── main.tsx

.env.example
index.html
package.json
tsconfig.json
tsconfig.app.json
tsconfig.node.json
vite.config.ts
```

**Structure Decision**: Aplicação SPA única na raiz do repositório (`src/` + `.storybook/`), separando estritamente componentes de UI puros (`src/components/ui/`), serviços HTTP/armazenamento (`src/services/`), estado global (`src/store/`), hooks locais de página (`src/hooks/`) e páginas/rotas (`src/pages/`, `src/routes/`). Essa separação cumpre os Princípios II e III da constituição e permite adicionar RF02, RF03, RF04, Service Worker (Etapa 2) e Module Federation (Etapa 3) sem refatorar a fundação.

---

## Pending Verifications & Isolation

1. **CORS na API local (`http://localhost:8080`)**:
   - **Por que é pendência**: `docs/backend.md` e `docs/open-api.json` não informam a política de CORS para `http://localhost:5173`.
   - **Isolamento no cliente**: `apiClient.ts` lê apenas `VITE_API_URL`. Se houver bloqueio de CORS durante o desenvolvimento, ativa-se proxy no `vite.config.ts` e muda-se apenas `.env.local` (`VITE_API_URL=/api`), sem alterar nenhum código de negócio ou requisição.
2. **Formato real das respostas de erro (`400`, `401`, `409`) e `200` de `GET /usuarios/eu`**:
   - **Por que é pendência**: Em `docs/open-api.json`, os schemas de erro de `/auth/cadastro` e `/auth/login` repetem `SessaoResposta`, e `GET /usuarios/eu` lista `UsuarioLogado` sob `401` omitindo `200`, divergindo da nota textual `{ "mensagem": "...", "campos": { ... } }` em `info.description`.
   - **Isolamento no cliente**: Toda interpretação de payload de erro fica isolada em `normalizarErroApi(status, body)` dentro de `src/services/api/apiClient.ts`, entregando um tipo estável `ApiError` (`{ status, mensagem, campos? }`) com fallbacks em português para thunks e páginas.

---

## Complexity Tracking

Nenhuma violação à constituição identificada.
