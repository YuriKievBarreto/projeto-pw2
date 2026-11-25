# Pesquisa e Decisões Técnicas: RF01 – Autenticação e Cadastro (e Fundação do Projeto)

**Feature**: `001-rf01-autenticacao-cadastro` | **Data**: 2026-11-24

## 1. Ferramenta de Build e Gerenciador de Pacotes

- **Decision**: Utilizar **Vite** como ferramenta de build/servidor de desenvolvimento e **npm** como gerenciador de pacotes (ambiente verificado localmente com Node `v24.0.2` e npm `11.3.0`).
- **Rationale**: Vite oferece inicialização rápida para React + TypeScript em modo estrito, suporte nativo a CSS Modules e variáveis de ambiente (`VITE_*`), além de proxy de desenvolvimento embutido para mitigar eventual ausência de CORS na API local sem alterar o código do cliente HTTP.
- **Alternatives considered**: Create React App (descontinuado/lento), Webpack manual (complexidade desnecessária na Etapa 1; Module Federation na Etapa 3 pode ser avaliado com plugins compatíveis ou migração controlada quando a Etapa 3 chegar).

## 2. Estado Global e Thunks

- **Decision**: Decisão da equipe adotar **Redux Toolkit (`@reduxjs/toolkit`)** com `configureStore`, `createSlice` e `createAsyncThunk`, em conjunto com `react-redux`, para o estado global de autenticação (`auth`).
- **Rationale**: O Redux Toolkit é a forma oficial recomendada de usar Redux e já inclui os thunks (`redux-thunk` / `createAsyncThunk`) nativamente, evitando boilerplate repetitivo de *action types* e *reducers* com `switch` e garantindo tipagem estrita em TypeScript sem `any`.
- **Alternatives considered**: Redux puro (`redux` + `redux-thunk` + `react-redux`). Caso o professor exija Redux puro, a migração fica restrita à pasta `src/store/` (`src/store/index.ts` e `src/store/slices/authSlice.ts`); a assinatura pública dos 4 thunks (`cadastrar`, `entrar`, `restaurarSessao`, `sair`), o formato de `AuthState` e todos os componentes, páginas e serviços permanecem intactos.

## 3. Estilização e UI Própria

- **Decision**: Utilizar **CSS Modules** (`*.module.css`) com variáveis CSS globais de tema em `src/styles/tokens.css` e reset mínimo em `src/styles/global.css`. Nenhuma biblioteca de componentes pronta será instalada.
- **Rationale**: Atende diretamente ao Princípio II da constituição (UI própria sem biblioteca pronta), evita colisões de classes, funciona nativamente no Vite e no Storybook sem dependências extras de CSS-in-JS, e facilita a reutilização de componentes pequenos.
- **Alternatives considered**: Tailwind CSS (adiciona dependência e DSL utilitária fora da escolha definida), styled-components/Emotion (overhead de runtime e configuração extra para SSR/Module Federation futuro), CSS global puro (alto risco de conflito de nomes).

## 4. Roteamento e Proteção de Rotas

- **Decision**: Utilizar **React Router** (`react-router-dom`) com componentes de guarda declarativos (`ProtectedStudentRoute`, `ProtectedAdminRoute`, `PublicOnlyRoute`) integrados ao estado `auth` do Redux.
- **Rationale**: Cumpre o Princípio II (React Router para todas as rotas), o Princípio V (separação entre rotas de estudante e rotas `/admin`, redirecionamentos por perfil/sessão) e as decisões do `/speckit-clarify`:
  - Visitante sem sessão em rota de estudante redireciona para `/login`, preservando a URL de origem (`pathname + search`) no estado de navegação para retorno após login bem-sucedido (`FR-012`). Para evitar que rotas futuras da Etapa 1 (`/doacoes`, `/anuncios/novo`, `/anuncios/:id`, `/anuncios/:id/editar`, `/perfil`, `/perfil/editar`, `/usuarios/:id`) caiam em `*` ("Página não encontrada") antes de seus RFs serem implementados, todas são registradas no `AppRouter` dentro de `ProtectedStudentRoute` apontando para uma página provisória "em construção" (`EmConstrucaoPage`).
  - Visitante sem sessão em `/admin` ou `/admin/*` redireciona para a rota pública reservada `/admin/login` na Etapa 1 (`FR-011`).
  - Estudante já autenticado que acessar `/login` ou `/cadastro` é redirecionado para `/vendas` (`FR-012`).
  - Qualquer rota desconhecida cai em `*` ("Página não encontrada").
- **Alternatives considered**: Verificação imperativa repetida dentro de cada página (duplicação de lógica e risco de flash de conteúdo protegido antes do redirecionamento).

## 5. Persistência da Sessão e Trade-off de Segurança do Token

- **Decision**: Persistir apenas o token JWT no `localStorage` do navegador (chave `marketplace_ifpb_token`) por meio de um módulo isolado `src/services/storage/tokenStorage.ts`. Na inicialização da aplicação, se houver token salvo, disparar o thunk de restauração chamando `GET /usuarios/eu` com `Authorization: Bearer <token>`.
- **Rationale**:
  - `docs/etapa-1.md` e o Princípio V exigem que a sessão (token) sobreviva a recarregamentos da página.
  - `docs/open-api.json` (`SessaoResposta`) entrega o JWT no corpo JSON de resposta de `POST /auth/login` e `POST /auth/cadastro`, e `docs/backend.md` exige enviá-lo no cabeçalho `Authorization: Bearer <token>`.
  - Persistir apenas o token (e não o objeto `usuario`) garante que `GET /usuarios/eu` sempre revalide a sessão e traga os dados atualizados (inclusive URLs assinadas de foto válidas por 1 hora) ao recarregar a página.
- **Trade-off de Segurança (Registrado Explicitamente)**:
  - **Risco**: Tokens armazenados em `localStorage` são acessíveis via JavaScript na mesma origem, tornando-se vulneráveis a roubo caso exista alguma brecha de Cross-Site Scripting (XSS).
  - **Por que assumimos na Etapa 1**: O backend fornecido pelo professor não utiliza cookies `HttpOnly` nem endpoint de refresh; o contrato exige o envio explícito do JWT via `Authorization: Bearer <token>`.
  - **Mitigações obrigatórias no frontend**:
    1. Proibir uso de `dangerouslySetInnerHTML`, `eval` ou inserção de HTML não escapado.
    2. Não instalar bibliotecas de UI de terceiros ou pacotes supérfluos (reduz superfície de ataques na cadeia de dependências).
    3. Limpar imediatamente o `localStorage` no logout (`sair`) e em qualquer resposta `401` (`restaurarSessao` ou uso ativo).
    4. Centralizar toda leitura/escrita/remoção em `tokenStorage.ts` para facilitar migração futura caso o backend passe a usar cookies `HttpOnly`.
- **Alternatives considered**:
  - `sessionStorage`: sofre o mesmo risco de XSS que `localStorage` e ainda perde a sessão ao abrir o link em nova aba/janela.
  - Estado apenas em memória (Redux): não sobrevive ao recarregamento da página, violando RF01 item 4 e Princípio V.
  - Cookie `HttpOnly`: mais seguro contra XSS, mas incompatível com o backend atual fornecido pelo professor.

## 6. Separação de Estado Global vs. Estado Local

- **Decision**:
  - **No Redux (`authSlice`)**: `usuario`, `token`, `expiraEm`, `statusRestauracao` (`'idle' | 'loading' | 'succeeded' | 'failed'`), `statusRequisicao` (`'idle' | 'loading' | 'succeeded' | 'failed'`), `erro` normalizado e `avisoSessaoExpirada`.
  - **Fora do Redux (estado local das páginas)**: lista de cursos carregada por `useCursos()` em `CadastroPage` (`cursos`, `carregando`, `erro`, `recarregar`), valores digitados nos formulários de login e cadastro, e erros de validação local por campo.
- **Rationale**: Segue estritamente o Princípio III da constituição e a linha **Redux** do RF01 em `docs/etapa-1.md`.
- **Alternatives considered**: Guardar `cursos` no Redux (proibido explicitamente por `docs/etapa-1.md`).

## 7. Storybook e Escopo de Componentes no RF01

- **Decision**: Configurar **Storybook** (`@storybook/react-vite`) rodando localmente para documentar **exclusivamente os 5 componentes de UI próprios necessários às telas do RF01**: `Button`, `TextField`, `SelectField`, `AlertMessage` e `LoadingSpinner`.
- **Rationale**: Cumpre o Princípio II sem antecipar componentes de requisitos futuros (perfil, anúncios, busca/filtros serão documentados quando suas respectivas features forem planejadas e implementadas). Componentes de UI permanecem puros (recebem dados e callbacks via props, sem chamadas à API ou Redux embutidos).
- **Alternatives considered**: Criar um catálogo amplo antecipado (aumentaria escopo e retrabalho sem necessidade real antes das features seguintes).

## 8. Pendências a Verificar na Implementação e Isolamento no Cliente de API

> [!WARNING]
> Os dois pontos abaixo **não constam** na documentação oficial do professor e **não devem ser presumidos** antes da verificação contra a API local em `http://localhost:8080`.

### Pendência 1 — Política de CORS da API Local
- **Problema**: `docs/backend.md` e `docs/open-api.json` definem `http://localhost:8080` como endereço da API, mas não especificam se o servidor responde aos headers `Access-Control-Allow-Origin` para a origem padrão do Vite (`http://localhost:5173`) nem quais métodos/headers são liberados no preflight (`OPTIONS` com `Authorization` e `Content-Type`).
- **Verificação planejada**: Ao iniciar a implementação, executar `GET /cursos` e `POST /auth/login` a partir do dev server Vite (`http://localhost:5173`) contra `http://localhost:8080` e inspecionar a aba Network do navegador.
- **Como o cliente de API se isola**:
  - `apiClient.ts` nunca fixa `http://localhost:8080` no código; ele lê `import.meta.env.VITE_API_URL` (definido em `.env.local` como `http://localhost:8080`).
  - Caso o backend bloqueie CORS entre portas diferentes, basta ativar um proxy de desenvolvimento no `vite.config.ts` (`/api` → `http://localhost:8080` com `rewrite`) e alterar apenas `.env.local` (`VITE_API_URL=/api`), sem tocar em `apiClient.ts`, nos thunks nem nos hooks.

### Pendência 2 — Formato Real das Respostas de Erro (`400`, `401`, `409`)
- **Problema**: Em `docs/open-api.json`:
  - `info.description` afirma: `Erros têm sempre o formato { "mensagem": "...", "campos": { "campo": "erro" } }`.
  - Porém, os blocos `responses` de erro (`400` e `409` em `/auth/cadastro`, `401` em `/auth/login`, `401` em `/usuarios/eu`) repetem os schemas de sucesso (`SessaoResposta` / `UsuarioLogado`), e `GET /usuarios/eu` omite explicitamente o schema de `200` (listando apenas `401`).
- **Verificação planejada**: Durante a implementação contra a API local, acionar propositalmente:
  1. `POST /auth/cadastro` com dados inválidos (`400`) para observar se `campos` traz as chaves exatas do formulário (`nome`, `email`, `senha`, `cursoId`, `telefone`) ou estrutura diferente.
  2. `POST /auth/cadastro` com e-mail já existente (`409`) para observar a mensagem retornada.
  3. `POST /auth/login` com senha incorreta (`401`) para confirmar o corpo retornado.
  4. `GET /usuarios/eu` com token válido (`200`) e com token inválido/ausente (`401`).
- **Como o cliente de API se isola**:
  - Toda leitura e tradução de respostas de erro HTTP fica concentrada em uma única função pura `normalizarErroApi(status, payload)` dentro de `src/services/api/apiClient.ts`.
  - Ela extrai `mensagem` (string) e `campos` (dicionário `Record<string, string>`), aceita variações defensivas caso algum campo venha com chave alternativa (ex.: `message` ou `erros`) e fornece mensagens padrão em português por código HTTP (`400`, `401`, `409`, `5xx`, erro de rede).
  - Páginas e slices consomem exclusivamente o tipo interno `ApiError` (`{ status, mensagem, campos? }`), ficando completamente isolados caso o payload real da API difira do exemplo repetido no OpenAPI.
