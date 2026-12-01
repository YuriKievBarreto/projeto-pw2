---

description: "Lista de tarefas executáveis para o RF02 (Perfil, itens 1 a 3) reaproveitando a fundação de RF01, RF03 e RF04"
---

# Tasks: RF02 – Perfil (Itens 1 a 3)

**Input**: Documentos de design em `/specs/004-rf02-perfil/`  
**Prerequisites**: `plan.md` (obrigatório), `spec.md` (obrigatório), `research.md`, `data-model.md`, `contracts/rf02-api.md`, `quickstart.md`

**Tests**: Conforme `.specify/memory/constitution.md`, testes unitários e E2E pertencem à Etapa 2. Na Etapa 1, não são geradas tarefas de suíte automatizada; a validação ocorre via `npm run typecheck`, `npm run build`, Storybook local (`npm run storybook` / `npm run build-storybook`) e cenários ponta a ponta em `quickstart.md`.

**Organization**: Tarefas agrupadas por preparação/fundação (reaproveitando RF01, RF03 e RF04) e pelas 3 Histórias de Usuário de `spec.md` em ordem de prioridade (`P1` → `P2`). O perfil exibido e sua listagem de anúncios ficam fora do Redux (`src/hooks/usePerfil.ts`), sem criação de novo slice — apenas os dois thunks de atualização do usuário logado (`atualizarPerfil` e `atualizarFotoPerfil`) estendem `src/store/slices/authSlice.ts`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos distintos, sem dependência de tarefa incompleta na mesma fase)
- **[Story]**: História de usuário correspondente (`US1`, `US2`, `US3`) — usada apenas nas fases de histórias de usuário
- Cada tarefa inclui os caminhos exatos de arquivos

## Path Conventions

- Aplicação SPA React + TypeScript única na raiz do repositório (`src/` e `.storybook/`), reaproveitando a fundação existente (`src/services/api/apiClient.ts`, `src/services/api/anunciosService.ts`, `src/services/api/cursosService.ts`, `src/hooks/useCursos.ts`, `src/utils/anuncioValidators.ts`, `src/utils/buscaAnunciosUrl.ts`, `src/routes/ProtectedStudentRoute.tsx`, `src/components/layout/StudentShell.tsx` e `src/components/ui/`), sem criar slice novo em `src/store/`.

---

## Phase 1: Setup (Shared Integration with RF01/RF03/RF04 Foundation)

**Purpose**: Extensão mínima dos tipos de autenticação/perfil e ajuste retrocompatível em `AnuncioCard` para suportar exibição do estado do anúncio no próprio `/perfil`

- [X] T001 Estender `src/types/auth.ts` adicionando `Perfil` e `AtualizarUsuarioRequest` e estendendo `AuthState` com os campos independentes de atualização de dados e foto, citando `Perfil.id`, `Perfil.nome`, `Perfil.curso`, `Perfil.telefone`, `Perfil.fotoUrl`, `AtualizarUsuarioRequest.nome`, `AtualizarUsuarioRequest.cursoId`, `AtualizarUsuarioRequest.telefone`, `AuthState.statusAtualizacaoPerfil`, `AuthState.erroAtualizacaoPerfil`, `AuthState.statusAtualizacaoFoto` e `AuthState.erroAtualizacaoFoto` em `specs/004-rf02-perfil/data-model.md` (reaproveitando `Curso` de `src/types/curso.ts`, `UsuarioLogado`, `StatusAssincrono` e `ApiError`)
- [X] T002 [P] Estender `src/components/ui/AnuncioCard/AnuncioCard.tsx`, `src/components/ui/AnuncioCard/AnuncioCard.module.css` e `src/components/ui/AnuncioCard/AnuncioCard.stories.tsx` adicionando as props opcionais retrocompatíveis `estadoAnuncioRotulo?: string` e `estadoAnuncioVariant?: StatusBadgeVariant` e documentando a variação de cartão com estado do anúncio no Storybook conforme `specs/004-rf02-perfil/contracts/rf02-api.md` (mantendo inalterados os cartões em `/vendas`, `/doacoes` e `/usuarios/:id`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Utilitários puros de iniciais/ID/validação, serviço de usuários isolando as pendências contratuais, componente puro `Avatar` no Storybook e thunks de atualização do usuário logado no `authSlice.ts`

**⚠️ CRITICAL**: Nenhuma história de usuário deve iniciar antes da conclusão desta fase

- [X] T003 [P] Implementar o módulo puro `src/utils/perfilUtils.ts` com `obterIniciaisNome` (Risco 7: espaços sobrando, 1 palavra, múltiplas palavras, letras acentuadas em português e fallback), `parseIdUsuarioParam` (rejeitando IDs inválidos sem chamada à API), `validarEdicaoPerfil`, `normalizarEdicaoPerfilRequest` e `obterVarianteEstadoAnuncio`, citando explicitamente `EditarPerfilFormValores.nome`, `EditarPerfilFormValores.cursoId`, `EditarPerfilFormValores.telefone`, `AtualizarUsuarioRequest.nome`, `AtualizarUsuarioRequest.cursoId` e `AtualizarUsuarioRequest.telefone` em `specs/004-rf02-perfil/data-model.md`
- [X] T004 [P] Implementar `src/services/api/usuariosService.ts` com `buscarMeuPerfil` (`GET /usuarios/eu`), `buscarPerfilPorId` (`GET /usuarios/{id}`), `listarAnunciosDoUsuario` (`GET /usuarios/{id}/anuncios?pagina={pagina}&tamanho=10`, reutilizando `normalizarPaginaAnuncios` de `src/services/api/anunciosService.ts` sem filtrar anúncios no cliente), `serializarAtualizacaoPerfil` + `atualizarMeuPerfil` (`PUT /usuarios/eu`), `montarFormDataFotoPerfil` + `atualizarMinhaFoto` (`PUT /usuarios/eu/foto`) e `normalizarUsuarioLogado`, todos com `autenticado: true` (Risco 9) e isolando as Pendências 1 a 4 conforme `specs/004-rf02-perfil/contracts/rf02-api.md`
- [X] T005 [P] Implementar o componente puro de UI `Avatar` em `src/components/ui/Avatar/Avatar.tsx`, `src/components/ui/Avatar/Avatar.module.css` e `src/components/ui/Avatar/Avatar.stories.tsx` utilizando `obterIniciaisNome`, tratamento de imagem ausente ou falha em `onError` com `key={fotoUrl}` (Riscos 6 e 7) e tamanhos `'sm' | 'md' | 'lg'`, documentando no Storybook estados com foto, sem foto (nome simples, composto e acentuado), foto com falha e tamanhos conforme `specs/004-rf02-perfil/contracts/rf02-api.md`
- [ ] T006 [P] Estender `src/store/slices/authSlice.ts` (sem criar slice novo) adicionando os thunks `atualizarPerfil` (`PUT /usuarios/eu`) e `atualizarFotoPerfil` (`PUT /usuarios/eu/foto`), os reducers `limparErroAtualizacaoPerfil` e `limparErroAtualizacaoFoto`, merge defensivo atualizando `state.usuario` diretamente com a resposta de cada `PUT` sem busca extra, tratamento que ignora `status === 401` nos erros locais (Risco 9) e reset em `sessaoExpiradaEmUsoAtivo` e `sair.fulfilled`, citando `AuthState.statusAtualizacaoPerfil`, `AuthState.erroAtualizacaoPerfil`, `AuthState.statusAtualizacaoFoto` e `AuthState.erroAtualizacaoFoto` em `specs/004-rf02-perfil/data-model.md`

**Checkpoint**: Fundação do RF02 pronta — tipos, serviço isolado, utilitários puros, `Avatar` no Storybook e sincronização global em `authSlice.ts` disponíveis para as 3 histórias de usuário.

---

## Phase 3: User Story 1 – Visualização do Próprio Perfil e do Perfil de Outro Estudante (Priority: P1) 🎯 MVP

**Goal**: Permitir que estudantes autenticados visualizem o próprio perfil em `/perfil` (foto/iniciais, nome, e-mail somente leitura, curso, telefone ou `"Não informado"`, todos os próprios anúncios com badge de estado paginados de 10 em 10 e botão `"Editar perfil"`) e o perfil de outro estudante em `/usuarios/:id` (redirecionando o próprio ID para `/perfil` com `replace` somente após sessão restaurada, exibindo tela dedicada `"Estudante não encontrado"` em ID inválido ou `404`, mostrando apenas os anúncios ativos retornados pela API e estado vazio diferenciado).

**Independent Test**: Acessar `/perfil` pelo link `"Perfil"` no cabeçalho de `StudentShell` (com saudação não clicável) e acessar `/usuarios/:id` a partir de `/anuncios/:id`, validando carga fresca em `/perfil`, redirect do próprio ID em `/usuarios/:id`, tela `"Estudante não encontrado"` para ID inválido (sem chamada à API) e `404`, erro de rede com `"Tentar novamente"`, paginação fixa de `10` itens sem alterar URL, badge de estado só em `/perfil`, iniciais/fallback e estados vazios diferenciados.

### Implementation for User Story 1

- [ ] T007 [US1] Implementar o hook local `usePerfil` (fora do Redux) em `src/hooks/usePerfil.ts` gerenciando `UsePerfilParams.modo`, `UsePerfilParams.usuarioId`, `UsePerfilParams.pagina`, `UsePerfilParams.habilitado`, `PerfilExibido.email`, `UsePerfilState.perfil`, `UsePerfilState.carregandoPerfil`, `UsePerfilState.erroPerfil`, `UsePerfilState.naoEncontrado`, `UsePerfilState.anuncios`, `UsePerfilState.carregandoAnunciosInicial`, `UsePerfilState.atualizandoAnuncios`, `UsePerfilState.erroAnuncios`, `UsePerfilState.recarregarPerfil` e `UsePerfilState.recarregarAnuncios` conforme `specs/004-rf02-perfil/data-model.md`, com dois `AbortController` + contadores monotônicos (`perfilRequestIdRef`, `anunciosRequestIdRef`) e limpeza imediata ao trocar perfil (Risco 1), `naoEncontrado = true` apenas para `usuarioId === null` (sem API) ou `404` (Risco 8, Pendência 5), descarte de `401` (Risco 9) e página fixa `tamanho = 10`
- [ ] T008 [P] [US1] Implementar a tela dedicada `"Estudante não encontrado"` em `src/pages/perfil/PerfilNaoEncontrado.tsx` (dentro da área logada com atalho para `/vendas`) e a folha de estilos compartilhada `src/pages/perfil/PerfilPages.module.css`
- [ ] T009 [US1] Implementar o componente compartilhado `PerfilVisualizacao` em `src/pages/perfil/PerfilVisualizacao.tsx` (estilizado por `src/pages/perfil/PerfilPages.module.css`) renderizando `Avatar`, nome, e-mail institucional somente leitura (exclusivo de `ehProprioPerfil`), curso, telefone ou `"Não informado"`, link/botão `"Editar perfil"` para `/perfil/editar` (exclusivo de `ehProprioPerfil`), carregamento/erro independentes com `AlertMessage` e `"Tentar novamente"`, grade de `<Link to="/anuncios/:id">` envolvendo `AnuncioCard` (badge de estado via `obterRotuloEstado` e `obterVarianteEstadoAnuncio` somente em `/perfil`, reutilizando `formatarPrecoBRL`, `obterRotuloEstadoConservacao` e `formatarDataPublicacaoPTBR`), `Pagination` com tamanho fixo `10` (`aria-busy="true"` durante `atualizandoAnuncios`) e `EmptyState` diferenciado (`/perfil` convidando a publicar com `/anuncios/novo`; `/usuarios/:id` com `"Este estudante não possui anúncios ativos no momento"` sem atalho)
- [ ] T010 [P] [US1] Implementar `src/pages/perfil/MeuPerfilPage.tsx` (`/perfil`, sempre disparando carga fresca via `usePerfil` no modo `'proprio'` ao montar, Risco 3, com `pagina` local iniciando em `1`) e `src/pages/perfil/UsuarioPerfilPage.tsx` (`/usuarios/:id`, validando `:id` com `parseIdUsuarioParam` sem chamada à API, aguardando `statusRestauracao === 'succeeded' && usuario !== null` para redirecionar o próprio ID via `<Navigate to="/perfil" replace />` com `habilitado: !ehProprioPerfil`, Risco 2, e exibindo `PerfilNaoEncontrado` ou `PerfilVisualizacao`)
- [ ] T011 [US1] Substituir `<EmConstrucaoPage titulo="Meu perfil" />` (`/perfil`) e `<EmConstrucaoPage titulo="Perfil do estudante" />` (`/usuarios/:id`) por `<MeuPerfilPage />` e `<UsuarioPerfilPage />` em `src/routes/AppRouter.tsx` dentro de `ProtectedStudentRoute` + `StudentShell` (conferindo que `src/components/layout/StudentShell.tsx` já possui `<NavLink to="/perfil">Perfil</NavLink>` e saudação informativa)

**Checkpoint**: User Story 1 (P1) funcional e validável de forma independente como MVP completo de visualização de perfis e seus anúncios.

---

## Phase 4: User Story 2 – Edição dos Próprios Dados do Perfil (Priority: P2)

**Goal**: Permitir que o estudante autenticado acesse `/perfil/editar` a partir do botão `"Editar perfil"` em `/perfil`, visualize seu e-mail institucional em somente leitura, edite nome, curso (carregado dinamicamente via `useCursos()`) e telefone opcional (removendo-o quando vazio), salve atualizando imediatamente o usuário logado no Redux sem busca extra e seja redirecionado para `/perfil` (ou retorne pelo link fixo `"Cancelar"`).

**Independent Test**: Abrir `/perfil/editar` a partir de `/perfil`, verificar lista dinâmica de cursos (`GET /cursos`), e-mail somente leitura e link `"Cancelar"` para `/perfil`; testar validações inválidas; alterar nome, curso e telefone (incluindo limpar telefone para removê-lo), salvar e confirmar atualização imediata de `Olá, <nome>` no cabeçalho e retorno para `/perfil`.

### Implementation for User Story 2

- [ ] T012 [US2] Implementar `src/pages/perfil/EditarPerfilPage.tsx` (complementando `src/pages/perfil/PerfilPages.module.css`) com a seção de edição dos dados pessoais: carga fresca de `buscarMeuPerfil` ao montar (fallback para `auth.usuario`), `TextField` somente leitura para `email`, `TextField` para `nome` e `telefone`, `SelectField` dinâmico integrado a `useCursos()` (`src/hooks/useCursos.ts`) com carregamento/erro `"Tentar novamente"`, validação via `validarEdicaoPerfil` citando `EditarPerfilFormValores.nome`, `EditarPerfilFormValores.cursoId` e `EditarPerfilFormValores.telefone` em `specs/004-rf02-perfil/data-model.md`, dispatch de `atualizarPerfil` bloqueando envios duplicados, exibição de `AuthState.erroAtualizacaoPerfil` preservando os campos digitados, link fixo `<Link to="/perfil">Cancelar</Link>` e redirecionamento para `/perfil` ao concluir com sucesso
- [ ] T013 [US2] Substituir `<EmConstrucaoPage titulo="Editar perfil" />` (`/perfil/editar`) por `<EditarPerfilPage />` em `src/routes/AppRouter.tsx` dentro de `ProtectedStudentRoute` + `StudentShell`

**Checkpoint**: User Stories 1 e 2 funcionais — visualização de perfis e edição completa dos dados textuais com atualização imediata da sessão ativas.

---

## Phase 5: User Story 3 – Envio ou Troca da Foto de Perfil (Priority: P2)

**Goal**: Permitir que o estudante autenticado envie ou substitua sua foto de perfil em `/perfil/editar` em seção totalmente independente do formulário de dados, com validação de formato (`JPEG`, `PNG` ou `WebP`) e limite de `5 MB`, pré-visualização temporária em avatar com liberação obrigatória de memória, botão próprio de envio que atualiza o usuário global sem busca extra e permanece em `/perfil/editar` com confirmação clara em português (sem apagar pré-visualização nem formulário se o envio falhar).

**Independent Test**: Em `/perfil/editar`, rejeitar formato inválido ou arquivo `> 5 MB` mantendo foto anterior e formulário intactos; selecionar imagem `JPEG`/`PNG`/`WebP` válida (`<= 5 MB`) visualizando o preview sem envio automático; simular falha no envio confirmando preservação do preview e do formulário; enviar foto válida com sucesso confirmando atualização imediata da foto na tela e em `auth.usuario`, mensagem de confirmação e permanência em `/perfil/editar`; validar `ProfilePhotoPicker` no Storybook.

### Implementation for User Story 3

- [ ] T014 [P] [US3] Implementar o componente puro de UI `ProfilePhotoPicker` em `src/components/ui/ProfilePhotoPicker/ProfilePhotoPicker.tsx`, `src/components/ui/ProfilePhotoPicker/ProfilePhotoPicker.module.css` e `src/components/ui/ProfilePhotoPicker/ProfilePhotoPicker.stories.tsx` compondo `Avatar` + `Button` + `<input type="file">` único (`accept={FOTO_ACCEPT_ATTR}`), exibição de `previewUrl ?? fotoAtualUrl`, botão próprio de envio, ação opcional para limpar seleção e feedback de `erro`/`sucesso`, documentando todos os estados no Storybook conforme `specs/004-rf02-perfil/contracts/rf02-api.md`
- [ ] T015 [US3] Integrar a seção independente de foto de perfil (`ProfilePhotoPicker`) em `src/pages/perfil/EditarPerfilPage.tsx`: validar o arquivo selecionado via `validarArquivoFoto` (`JPEG`, `PNG` ou `WebP`, até `5 MB`), gerenciar `URL.createObjectURL` com `URL.revokeObjectURL` obrigatório ao trocar arquivo, limpar seleção, concluir envio (`fulfilled`) e desmontar a página (Risco 4), despachar o thunk `atualizarFotoPerfil` mantendo pré-visualização e formulário de dados preservados em caso de erro `AuthState.erroAtualizacaoFoto` (Risco 5), e permanecer em `/perfil/editar` exibindo a foto atualizada e confirmação em português após sucesso (sem remoção isolada de foto nesta etapa)

**Checkpoint**: Todas as 3 histórias de usuário do RF02 completas — visualização, edição de dados e troca de foto totalmente operacionais.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação estrita de tipos, build de produção, build do Storybook e validação ponta a ponta contra a API local e as 6 pendências contratuais

- [ ] T016 [P] Validar compilação TypeScript estrita (`npm run typecheck`), build de produção (`npm run build`) e build do Storybook (`npm run build-storybook`), confirmando ausência de slice novo em `src/store/`, zero uso de `any` sem justificativa e textos 100% em português em todos os arquivos do RF02
- [ ] T017 Executar o roteiro de validação manual em `specs/004-rf02-perfil/quickstart.md` contra a API local (`http://localhost:8080`) verificando as 6 pendências contratuais e os 9 riscos técnicos (ajustando apenas pontos isolados de adaptação em `src/services/api/usuariosService.ts` / `src/services/api/apiClient.ts` se necessário, e registrando como pendência do backend caso `GET /usuarios/{id}/anuncios` retorne itens não ativos para terceiros em vez de filtrar no cliente)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1 — `T001`–`T002`)**: Sem dependências; inicia imediatamente e prepara tipos e variação de `AnuncioCard`.
- **Foundational (Phase 2 — `T003`–`T006`)**: `T003` e `T005` dependem no máximo de `T001` (tipos); `T004` e `T006` dependem de `T001` (`Perfil`, `AtualizarUsuarioRequest`, `AuthState`). **Bloqueia todas as User Stories**.
- **User Story 1 (Phase 3 — `T007`–`T011`)**: Depende de Phase 1 (`T001`, `T002`) e Phase 2 (`T003`–`T005`).
- **User Story 2 (Phase 4 — `T012`–`T013`)**: Depende de Phase 2 (`T003`, `T004`, `T006`); integra em `AppRouter.tsx` após `T011` para evitar conflitos no mesmo arquivo.
- **User Story 3 (Phase 5 — `T014`–`T015`)**: `T014` depende apenas de `T005` (`Avatar`); `T015` depende de `T006` (`atualizarFotoPerfil`), `T012` (`EditarPerfilPage.tsx`) e `T014` (`ProfilePhotoPicker`).
- **Polish (Phase 6 — `T016`–`T017`)**: Depende da conclusão de `T001`–`T015`.

### User Story Dependencies

- **US1 (P1)**: Independente após Phase 2 (`T001`–`T006`); entrega `/perfil` e `/usuarios/:id` completos como MVP.
- **US2 (P2)**: Independente na camada de dados após Phase 2 (`T003`, `T004`, `T006`); conecta o botão `"Editar perfil"` de `/perfil` a `/perfil/editar`.
- **US3 (P2)**: Compõe a seção independente de foto dentro de `/perfil/editar` (`T012`), usando seu próprio estado e thunk (`atualizarFotoPerfil`).

### Within Each User Story

- Tipos (`T001`) e utilitários/serviço/thunks (`T003`–`T006`) antes de hooks (`T007`) e páginas (`T009`, `T010`, `T012`, `T015`).
- Componentes de UI puros (`T002`, `T005`, `T014`) sem acoplamento à API antes das telas que os compõem.
- `AppRouter.tsx` atualizado por história (`T011` para US1 e `T013` para US2) para evitar conflito de edição simultânea.

### Parallel Opportunities

- **Phase 1**: `T001` e `T002` atuam em arquivos distintos e podem rodar em paralelo.
- **Phase 2**: Após `T001`, `T003`, `T004`, `T005` (após `T003` ou junto combinando assinatura de `obterIniciaisNome`) e `T006` (após `T004` ou junto combinando assinatura de `usuariosService`) atuam em arquivos separados.
- **Phase 3 (US1)**: `T007`, `T008` e a criação de `T010` podem avançar em paralelo após a fundação, convergindo em `T009` e `T011`.
- **Phase 5 (US3)**: `T014` (`ProfilePhotoPicker`) pode ser construído em paralelo a `T012`/`T013` antes de `T015`.

---

## Parallel Example

```text
# Fase 1 (Setup):
Task: "T001 Estender tipos em src/types/auth.ts"
Task: "T002 [P] Estender AnuncioCard + Storybook em src/components/ui/AnuncioCard/"

# Fase 2 (Foundational — arquivos distintos):
Task: "T003 [P] Utilitários puros em src/utils/perfilUtils.ts"
Task: "T004 [P] Serviço de usuários em src/services/api/usuariosService.ts"
Task: "T005 [P] Componente Avatar + Storybook em src/components/ui/Avatar/"
Task: "T006 [P] Thunks atualizarPerfil e atualizarFotoPerfil em src/store/slices/authSlice.ts"

# Fase 3 (US1) + Fase 5 (US3 UI pura):
Task: "T008 [P] [US1] Tela PerfilNaoEncontrado + PerfilPages.module.css"
Task: "T014 [P] [US3] Componente ProfilePhotoPicker + Storybook"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir **Phase 1 (Setup)** (`T001`–`T002`) e **Phase 2 (Foundational)** (`T003`–`T006`).
2. Concluir **Phase 3 (User Story 1)** (`T007`–`T011`).
3. **STOP and VALIDATE**: Validar `/perfil`, `/usuarios/:id`, redirect do próprio ID, tela `"Estudante não encontrado"`, paginação fixa de `10`, badge de estado só em `/perfil` e stories de `Avatar` e `AnuncioCard`.

### Incremental Delivery

1. Setup + Foundational (`T001`–`T006`) → Base tipada, serviço isolado, iniciais/ID, `Avatar` e thunks no `authSlice` prontos.
2. US1 (`T007`–`T011`) → Visualização completa de `/perfil` e `/usuarios/:id` (MVP).
3. US2 (`T012`–`T013`) → Edição de dados pessoais em `/perfil/editar` com atualização imediata no `StudentShell` e redirect para `/perfil`.
4. US3 (`T014`–`T015`) → Envio/troca independente da foto de perfil com pré-visualização, liberação de `ObjectURL` e Storybook de `ProfilePhotoPicker`.
5. Polish (`T016`–`T017`) → `typecheck`, `build`, `build-storybook` e verificação das 6 pendências contratuais contra `http://localhost:8080`.

### Parallel Team Strategy

- Pessoa A foca em camada de dados/Redux/hook (`T001`, `T004`, `T006`, `T007`) enquanto Pessoa B constrói UI pura e Storybook (`T002`, `T003`, `T005`, `T014`), unificando nas páginas em `src/pages/perfil/` (`T008`–`T013`, `T015`) e validando juntas em `T016`–`T017`.

---

## Notes

- `[P]` indica arquivos distintos sem dependência direta de tarefa incompleta na mesma fase.
- `[US1]`, `[US2]` e `[US3]` mapeiam exatamente as 3 histórias de usuário de `specs/004-rf02-perfil/spec.md`.
- Nenhum slice novo deve ser criado em `src/store/`; apenas `authSlice.ts` é estendido para manter `auth.usuario` atualizado após `PUT /usuarios/eu` e `PUT /usuarios/eu/foto`.
- Não há tarefas de testes automatizados nesta fase (pertencem à Etapa 2 conforme `.specify/memory/constitution.md`).
