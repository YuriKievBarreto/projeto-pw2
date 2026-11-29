---

description: "Lista de tarefas executáveis para o RF03 (Anúncios) reaproveitando a fundação do RF01"
---

# Tasks: RF03 – Anúncios

**Input**: Documentos de design em `/specs/002-rf03-anuncios/`  
**Prerequisites**: `plan.md` (obrigatório), `spec.md` (obrigatório), `research.md`, `data-model.md`, `contracts/rf03-api.md`, `quickstart.md`

**Tests**: Conforme `.specify/memory/constitution.md`, testes unitários e E2E pertencem à Etapa 2. Na Etapa 1, não são geradas tarefas de suíte automatizada; a validação ocorre via `npm run typecheck`, `npm run build`, Storybook local (`npm run storybook` / `npm run build-storybook`) e cenários ponta a ponta em `quickstart.md`.

**Organization**: Tarefas agrupadas por fase de preparação/fundação (reaproveitando o RF01) e pelas 4 Histórias de Usuário de `spec.md` em ordem de prioridade (`P1` → `P2`), permitindo implementação e validação independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos distintos, sem dependência de tarefa incompleta na mesma fase)
- **[Story]**: História de usuário correspondente (`US1`, `US2`, `US3`, `US4`) — usada apenas nas fases de histórias de usuário
- Cada tarefa inclui os caminhos exatos de arquivos

## Path Conventions

- Aplicação SPA React + TypeScript única na raiz do repositório (`src/` e `.storybook/`), reaproveitando a fundação do RF01 (`src/services/api/apiClient.ts`, `src/store/index.ts`, `src/store/slices/authSlice.ts`, `src/routes/`, `src/components/layout/StudentShell.tsx` e `src/components/ui/`).

---

## Phase 1: Setup (Shared Integration with RF01 Foundation)

**Purpose**: Extensão pontual do cliente HTTP existente para suportar HTTP `413` e definição dos contratos TypeScript do RF03

- [X] T001 Adicionar o fallback HTTP `413` (`'Uma ou mais fotos ultrapassam o limite máximo de 5 MB.'`) em `mensagemPadraoPorStatus` no cliente existente `src/services/api/apiClient.ts` conforme `specs/002-rf03-anuncios/contracts/rf03-api.md` (reaproveitando o suporte já existente a `FormData`, JWT e expiração `401`)
- [X] T002 [P] Criar todos os tipos TypeScript e DTOs do RF03 citando `Categoria.id`, `Categoria.nome`, `Categoria.slug`, `OpcaoEstadoConservacao.valor`, `OpcaoEstadoConservacao.rotulo`, `FotoAnuncio.id`, `FotoAnuncio.url`, `FotoAnuncio.capa`, `PerfilAnunciante.id`, `PerfilAnunciante.nome`, `PerfilAnunciante.curso`, `PerfilAnunciante.telefone`, `PerfilAnunciante.fotoUrl`, `AnuncioDetalhe.id`, `AnuncioDetalhe.titulo`, `AnuncioDetalhe.descricao`, `AnuncioDetalhe.modalidade`, `AnuncioDetalhe.preco`, `AnuncioDetalhe.estado`, `AnuncioDetalhe.estadoConservacao`, `AnuncioDetalhe.categoria`, `AnuncioDetalhe.localEntrega`, `AnuncioDetalhe.capaUrl`, `AnuncioDetalhe.fotos`, `AnuncioDetalhe.anunciante`, `AnuncioDetalhe.publicadoEm`, `AnuncioDetalhe.atualizadoEm`, `NovoAnuncioPayload`, `EdicaoAnuncioPayload`, `AlterarEstadoRequest` e `AnunciosState` em `specs/002-rf03-anuncios/data-model.md` no arquivo `src/types/anuncio.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Validadores centralizados, serviços/hooks locais de listas dinâmicas, slice base `anuncios` registrado na store e os 4 novos componentes puros de UI no Storybook

**⚠️ CRITICAL**: Nenhuma história de usuário deve iniciar antes da conclusão desta fase

- [X] T003 [P] Implementar constantes centralizadas de validação (isolando Pendência 5), validadores puros de campos e fotos, parse/formatação BRL, lista de estados permitidos por modalidade e `ehAnuncianteDono` citando `AnuncioFormValores.titulo`, `AnuncioFormValores.descricao`, `AnuncioFormValores.modalidade`, `AnuncioFormValores.preco`, `AnuncioFormValores.estadoConservacao`, `AnuncioFormValores.categoriaId`, `AnuncioFormValores.localEntrega`, `FotoGerenciavel.chaveLocal`, `FotoGerenciavel.origem`, `FotoGerenciavel.urlPreview`, `FotoGerenciavel.capa`, `AnuncioDetalhe.anunciante` e `PerfilAnunciante.id` em `specs/002-rf03-anuncios/data-model.md` no arquivo `src/utils/anuncioValidators.ts`
- [X] T004 [P] Implementar o serviço público `listarCategorias` (`GET /categorias`, retornando `Categoria[]` conforme `Categoria.id`, `Categoria.nome` e `Categoria.slug` em `specs/002-rf03-anuncios/data-model.md` e `specs/002-rf03-anuncios/contracts/rf03-api.md`) em `src/services/api/categoriasService.ts` e o hook local `useCategorias` (fora do Redux, com `AbortController`, `carregando`, `erro` e `recarregar`, no padrão de `src/hooks/useCursos.ts`) em `src/hooks/useCategorias.ts`
- [X] T005 [P] Implementar o serviço público `listarEstadosConservacao` (`GET /estados-conservacao`, retornando `OpcaoEstadoConservacao[]` conforme `OpcaoEstadoConservacao.valor` e `OpcaoEstadoConservacao.rotulo` em `specs/002-rf03-anuncios/data-model.md` e `specs/002-rf03-anuncios/contracts/rf03-api.md`) em `src/services/api/estadosConservacaoService.ts` e o hook local `useEstadosConservacao` (fora do Redux, com `AbortController`, `carregando`, `erro` e `recarregar`) em `src/hooks/useEstadosConservacao.ts`
- [X] T006 Criar a estrutura base do slice `anunciosSlice` inicializando `AnunciosState.anuncioAtual`, `AnunciosState.statusBusca`, `AnunciosState.erroBusca`, `AnunciosState.naoEncontrado`, `AnunciosState.statusSalvamento`, `AnunciosState.erroSalvamento`, `AnunciosState.statusAlteracaoEstado` e `AnunciosState.erroAlteracaoEstado` conforme `specs/002-rf03-anuncios/data-model.md`, com reducers `limparAnuncioAtual` e `limparErrosAnuncio` e limpeza automática em `extraReducers` para `sair.fulfilled` e `sessaoExpiradaEmUsoAtivo`, em `src/store/slices/anunciosSlice.ts`, e registrar `anuncios: anunciosReducer` em `src/store/index.ts`
- [X] T007 [P] Implementar o componente puro de UI `TextAreaField` (com contador de caracteres opcional, erro acessível e sem lógica de API/Redux) com CSS Modules e stories no Storybook conforme `specs/002-rf03-anuncios/contracts/rf03-api.md` em `src/components/ui/TextAreaField/TextAreaField.tsx`, `src/components/ui/TextAreaField/TextAreaField.module.css` e `src/components/ui/TextAreaField/TextAreaField.stories.tsx`
- [X] T008 [P] Implementar o componente puro de UI `StatusBadge` (variantes semânticas para estados e modalidades, sem lógica de API/Redux) com CSS Modules e stories no Storybook conforme `specs/002-rf03-anuncios/contracts/rf03-api.md` em `src/components/ui/StatusBadge/StatusBadge.tsx`, `src/components/ui/StatusBadge/StatusBadge.module.css` e `src/components/ui/StatusBadge/StatusBadge.stories.tsx`
- [ ] T009 [P] Implementar o componente puro de UI `PhotoManager` (pré-visualização, remoção individual, escolha da capa, tratamento de `onError`, sem reordenação manual e sem lógica de API/Redux) com CSS Modules e stories no Storybook conforme `specs/002-rf03-anuncios/contracts/rf03-api.md` em `src/components/ui/PhotoManager/PhotoManager.tsx`, `src/components/ui/PhotoManager/PhotoManager.module.css` e `src/components/ui/PhotoManager/PhotoManager.stories.tsx`
- [ ] T010 [P] Implementar o componente puro de UI `PhotoGallery` (início na foto de capa, miniaturas clicáveis, navegação anterior/próxima, fallback de imagem expirada em `onError` com `onReloadImages` opcional e sem lógica de API/Redux) com CSS Modules e stories no Storybook conforme `specs/002-rf03-anuncios/contracts/rf03-api.md` em `src/components/ui/PhotoGallery/PhotoGallery.tsx`, `src/components/ui/PhotoGallery/PhotoGallery.module.css` e `src/components/ui/PhotoGallery/PhotoGallery.stories.tsx`

**Checkpoint**: Fundação do RF03 pronta — `npm run typecheck`, `npm run build` e `npm run storybook` devem compilar com os 4 novos componentes de UI integrados à store.

---

## Phase 3: User Story 1 – Criação e Publicação de Novo Anúncio (Priority: P1) 🎯 MVP

**Goal**: Permitir que o estudante autenticado acesse `/anuncios/novo`, carregue categorias e estados de conservação da API, valide localmente os campos e de 1 a 10 fotos (com pré-visualização, remoção e escolha da capa; preço obrigatório em venda e oculto em doação), publique imediatamente via `POST /anuncios` como `ativo` e siga para `/anuncios/:id`.

**Independent Test**: Acessar `/anuncios/novo` autenticado, verificar carregamento dinâmico de `GET /categorias` e `GET /estados-conservacao` (inclusive erro e lista vazia), alternar `venda`/`doação` confirmando exibição/ocultação de preço, testar validações de texto/preço/fotos, selecionar múltiplas fotos com pré-visualização/remoção/troca de capa e publicar um anúncio válido confirmando resposta `201`, estado `ativo` e redirecionamento para `/anuncios/:id`.

### Implementation for User Story 1

- [ ] T011 [P] [US1] Implementar `normalizarAnuncioDetalhe`, `montarFormDataCriacao` (isolando Pendências 1 e 3) e `criarAnuncioApi` consumindo `POST /anuncios` (`multipart/form-data`, autenticado) citando `NovoAnuncioPayload.titulo`, `NovoAnuncioPayload.descricao`, `NovoAnuncioPayload.modalidade`, `NovoAnuncioPayload.preco`, `NovoAnuncioPayload.estadoConservacao`, `NovoAnuncioPayload.categoriaId`, `NovoAnuncioPayload.localEntrega`, `NovoAnuncioPayload.fotos` e `NovoAnuncioPayload.capaIndice` em `specs/002-rf03-anuncios/data-model.md` e `specs/002-rf03-anuncios/contracts/rf03-api.md` no arquivo `src/services/api/anunciosService.ts`
- [ ] T012 [US1] Adicionar o thunk `criarAnuncio` e seus `extraReducers` em `src/store/slices/anunciosSlice.ts` atualizando `AnunciosState.statusSalvamento`, `AnunciosState.erroSalvamento` e `AnunciosState.anuncioAtual` conforme `specs/002-rf03-anuncios/data-model.md`
- [ ] T013 [US1] Implementar o formulário de domínio `AnuncioForm` com estado local (campos de `AnuncioFormValores`, preço visível/obrigatório em `venda` e oculto/descartado em `doação`, suporte a modo `'criacao'` e `'edicao'`, gerenciamento de `FotoGerenciavel` com `URL.createObjectURL` e revogação via `URL.revokeObjectURL` ao remover/desmontar, fallback automático da capa para a primeira foto restante, consumo de `useCategorias` e `useEstadosConservacao` tratando carregamento/erro/vazio e reutilizando `TextField`, `TextAreaField`, `SelectField`, `PhotoManager`, `AlertMessage` e `Button`) em `src/pages/anuncios/AnuncioForm.tsx` e `src/pages/anuncios/AnuncioForm.module.css`
- [ ] T014 [US1] Implementar a página `NovoAnuncioPage` utilizando `AnuncioForm` no modo `'criacao'`, despachando `criarAnuncio`, impedindo envios duplicados durante `AnunciosState.statusSalvamento === 'loading'`, exibindo `AnunciosState.erroSalvamento` (`400`/`413`/rede) preservando os dados digitados e redirecionando para `/anuncios/:id` após publicação imediata como `ativo` em `src/pages/anuncios/NovoAnuncioPage.tsx`
- [ ] T015 [US1] Substituir a rota provisória `/anuncios/novo` por `<NovoAnuncioPage />` dentro de `ProtectedStudentRoute` e `StudentShell` em `src/routes/AppRouter.tsx`

**Checkpoint**: User Story 1 funcional e validável de forma independente para o fluxo completo de criação e publicação imediata de anúncios.

---

## Phase 4: User Story 2 – Visualização do Detalhe do Anúncio (Priority: P1)

**Goal**: Permitir que estudantes autenticados visualizem em `/anuncios/:id` a galeria de fotos com destaque da capa, os dados completos do anúncio, o link para `/usuarios/:id`, os botões "Tenho interesse" e "Negociar" desabilitados apenas para não-donos (ocultos para o dono), aviso claro em anúncios não ativos vistos por não-donos e diferenciação entre "Anúncio não encontrado" (`404`/ID inválido) e falha de rede/servidor com retry.

**Independent Test**: Acessar `/anuncios/:id` como dono e como outro estudante, verificando carregamento, galeria com capa e fallback de imagem expirada, preço oculto em doação, link `/usuarios/:id`, visibilidade/ocultação de "Tenho interesse"/"Negociar" e link de edição, aviso em anúncio não ativo para não-dono, tela "Anúncio não encontrado" em ID inexistente/inválido e alerta com "Tentar novamente" quando a API falhar.

### Implementation for User Story 2

- [ ] T016 [P] [US2] Adicionar `buscarAnuncioPorId` consumindo `GET /anuncios/{id}` (autenticado, normalizando o retorno com `normalizarAnuncioDetalhe` para isolar Pendência 3) conforme `specs/002-rf03-anuncios/contracts/rf03-api.md` em `src/services/api/anunciosService.ts`
- [ ] T017 [P] [US2] Criar o componente de feedback `AnuncioEstadoFeedback` para renderizar a tela dedicada `"Anúncio não encontrado"` (com links para `/vendas` e `/doacoes`) e a tela de `"Acesso negado"` (com link para `/anuncios/:id`) em `src/pages/anuncios/AnuncioEstadoFeedback.tsx` e `src/pages/anuncios/AnuncioEstadoFeedback.module.css`
- [ ] T018 [US2] Adicionar o thunk `buscarAnuncio` e seus `extraReducers` em `src/store/slices/anunciosSlice.ts`, validando ID numérico positivo antes da chamada e diferenciando `404`/ID inválido (`AnunciosState.naoEncontrado = true`) de erro de rede/servidor (`AnunciosState.naoEncontrado = false` e `AnunciosState.erroBusca` para retry) conforme `specs/002-rf03-anuncios/data-model.md`
- [ ] T019 [US2] Implementar a página `AnuncioDetalhePage` despachando `buscarAnuncio`, tratando carregamento (`LoadingSpinner`), `"Anúncio não encontrado"` (`AnuncioEstadoFeedback`), erro de rede/servidor com `"Tentar novamente"` (`AlertMessage`), exibindo `PhotoGallery` (com recarga via `buscarAnuncio` se foto expirar), `StatusBadge`, dados completos de `AnuncioDetalhe` (preço apenas em vendas), link para `/usuarios/${anunciante.id}`, aviso `AlertMessage variant="warning"` para anúncio não ativo visto por não-dono, botões `"Tenho interesse"` e `"Negociar"` desabilitados com legenda de etapa futura apenas para não-donos (ocultos para o dono) e botão/link **Editar anúncio** (`/anuncios/:id/editar`) visível apenas para o dono em `src/pages/anuncios/AnuncioDetalhePage.tsx` e `src/pages/anuncios/AnuncioDetalhePage.module.css`
- [ ] T020 [US2] Substituir a rota provisória `/anuncios/:id` por `<AnuncioDetalhePage />` dentro de `ProtectedStudentRoute` e `StudentShell` em `src/routes/AppRouter.tsx`

**Checkpoint**: User Stories 1 e 2 (P1) completas, entregando o ciclo mínimo completo de publicar e visualizar um anúncio.

---

## Phase 5: User Story 3 – Edição de Anúncio pelo Anunciante (Priority: P2)

**Goal**: Permitir que apenas o estudante anunciante edite seu anúncio em `/anuncios/:id/editar` com modalidade somente leitura, pré-preenchimento dos dados atuais, remoção de fotos existentes, adição de novas fotos ao final (total 1 a 10) e troca da foto de capa sem reordenação manual, exibindo acesso negado com link para `/anuncios/:id` a não-donos e "Anúncio não encontrado" quando inexistente.

**Independent Test**: Acessar `/anuncios/:id/editar` como dono, verificar pré-carregamento e modalidade bloqueada, remover foto existente, adicionar nova foto, trocar a capa e salvar confirmando redirecionamento para `/anuncios/:id` atualizado; acessar `/anuncios/:id/editar` como outro estudante confirmando bloqueio do formulário e mensagem de acesso negado com link de volta.

### Implementation for User Story 3

- [ ] T021 [P] [US3] Adicionar `montarFormDataEdicao` (isolando Pendências 1 e 2) e `editarAnuncioApi` consumindo `PUT /anuncios/{id}` (`multipart/form-data`, autenticado) citando `EdicaoAnuncioPayload.titulo`, `EdicaoAnuncioPayload.descricao`, `EdicaoAnuncioPayload.modalidade`, `EdicaoAnuncioPayload.preco`, `EdicaoAnuncioPayload.estadoConservacao`, `EdicaoAnuncioPayload.categoriaId`, `EdicaoAnuncioPayload.localEntrega`, `EdicaoAnuncioPayload.fotosMantidas`, `EdicaoAnuncioPayload.fotos`, `EdicaoAnuncioPayload.capaId` e `EdicaoAnuncioPayload.capaIndice` em `specs/002-rf03-anuncios/data-model.md` e `specs/002-rf03-anuncios/contracts/rf03-api.md` em `src/services/api/anunciosService.ts`
- [ ] T022 [US3] Adicionar o thunk `editarAnuncio` e seus `extraReducers` em `src/store/slices/anunciosSlice.ts` atualizando `AnunciosState.statusSalvamento`, `AnunciosState.erroSalvamento` e `AnunciosState.anuncioAtual` conforme `specs/002-rf03-anuncios/data-model.md`
- [ ] T023 [US3] Implementar a página `EditarAnuncioPage` carregando o anúncio via `buscarAnuncio`, tratando carregamento (`LoadingSpinner`), `"Anúncio não encontrado"` (`AnuncioEstadoFeedback`), falha de rede/servidor com `"Tentar novamente"` (`AlertMessage`) e verificação de autoria via `ehAnuncianteDono` (exibindo `AnuncioEstadoFeedback` de acesso negado com link para `/anuncios/:id` sem mostrar o formulário para não-donos ou em erro `403`); para o dono, pré-preencher `AnuncioForm` no modo `'edicao'` com modalidade somente leitura, remoção/adição de fotos ao final e troca de capa sem reordenação manual, despachar `editarAnuncio` e redirecionar para `/anuncios/:id` ao salvar em `src/pages/anuncios/EditarAnuncioPage.tsx`
- [ ] T024 [US3] Substituir a rota provisória `/anuncios/:id/editar` por `<EditarAnuncioPage />` dentro de `ProtectedStudentRoute` e `StudentShell` em `src/routes/AppRouter.tsx`

**Checkpoint**: User Story 3 completa — fluxo de edição protegido por autoria e sem regressão nas histórias P1.

---

## Phase 6: User Story 4 – Alteração do Estado do Anúncio pelo Anunciante (Priority: P2)

**Goal**: Permitir que apenas o anunciante dono altere o estado do anúncio em `/anuncios/:id` entre os 4 estados da sua modalidade (`ativo`, `pausado`, `reservado`, `vendido` em vendas; `ativo`, `pausado`, `reservado`, `concluido` em doações) com alternância livre inclusive após `vendido`/`concluído`.

**Independent Test**: Em `/anuncios/:id` autenticado como dono, validar que uma venda exibe apenas os 4 estados de venda e uma doação exibe apenas os 4 estados de doação, alternar livremente inclusive saindo de `Vendido`/`Concluído` para `Ativo`, confirmar bloqueio durante carregamento, e validar preservação do estado anterior com mensagem de erro quando a alteração falhar.

### Implementation for User Story 4

- [ ] T025 [P] [US4] Adicionar `alterarEstadoAnuncioApi` consumindo `PATCH /anuncios/{id}/estado` (`application/json`, autenticado) citando `AlterarEstadoRequest.estado` em `specs/002-rf03-anuncios/data-model.md` e `specs/002-rf03-anuncios/contracts/rf03-api.md` em `src/services/api/anunciosService.ts`
- [ ] T026 [US4] Adicionar o thunk `alterarEstadoAnuncio` e seus `extraReducers` em `src/store/slices/anunciosSlice.ts` atualizando `AnunciosState.statusAlteracaoEstado`, `AnunciosState.erroAlteracaoEstado` e `AnunciosState.anuncioAtual` (mantendo o estado anterior visível em caso de erro) conforme `specs/002-rf03-anuncios/data-model.md`
- [ ] T027 [US4] Integrar o controle exclusivo do anunciante para alteração de estado em `src/pages/anuncios/AnuncioDetalhePage.tsx`, exibindo somente os 4 estados válidos da modalidade (`Ativo`, `Pausado`, `Reservado`, `Vendido` em vendas; `Ativo`, `Pausado`, `Reservado`, `Concluído` em doações) com alternância livre inclusive após `Vendido`/`Concluído`, bloqueio durante carregamento, atualização imediata no sucesso e exibição de `AnunciosState.erroAlteracaoEstado` sem perder o estado anterior em caso de falha

**Checkpoint**: Todas as 4 histórias de usuário do RF03 implementadas e independentemente validáveis.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Verificação das 5 pendências contratuais contra a API local, revisão do ciclo de vida de fotos/expiração de 1h, build estrito e validação ponta a ponta

- [ ] T028 [P] Validar as 5 pendências contratuais contra a API local (`http://localhost:8080`) conforme `specs/002-rf03-anuncios/quickstart.md` (corpo multipart de `POST`/`PUT`, remoção de fotos e capa na edição, presença de `anunciante.id`, respostas reais de erro `400`/`403`/`404`/`413` e limites reais de fotos/textos), ajustando exclusivamente `src/services/api/anunciosService.ts`, `src/services/api/apiClient.ts` ou `src/utils/anuncioValidators.ts` caso haja divergência
- [ ] T029 Revisar ciclo de vida de imagens (zero persistência de URLs assinadas de 1 hora em `localStorage`/`sessionStorage`, revogação de `ObjectURL`s em `src/pages/anuncios/AnuncioForm.tsx`, fallback de `onError` em `src/components/ui/PhotoGallery/PhotoGallery.tsx` e `src/components/ui/PhotoManager/PhotoManager.tsx`) e consistência visual/português em `src/pages/anuncios/` e `src/components/ui/`
- [ ] T030 Executar `npm run typecheck`, `npm run build`, `npm run build-storybook` (e `npm run storybook` localmente) e percorrer os cenários A–E de `specs/002-rf03-anuncios/quickstart.md` confirmando zero erros de TypeScript estrito, zero usos injustificados de `any` e nenhuma regressão no RF01

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências — inicia imediatamente (`T001`, `T002`).
- **Foundational (Phase 2)**: Depende da Phase 1 — **BLOQUEIA** todas as histórias de usuário (`T003`–`T010`).
- **User Stories (Phase 3–Phase 6)**: Todas dependem da conclusão da Phase 2.
  - **US1 (P1 — Criação)** pode iniciar imediatamente após a Phase 2 (`T011`–`T015`).
  - **US2 (P1 — Detalhe)** pode iniciar em paralelo com US1 após a Phase 2 (para testar ponta a ponta, pode reutilizar anúncios já existentes na API ou criados via US1) (`T016`–`T020`).
  - **US3 (P2 — Edição)** reutiliza `AnuncioForm` (criado em `T013` da US1) e `buscarAnuncio` + `AnuncioEstadoFeedback` (criados em `T017`/`T018` da US2) (`T021`–`T024`).
  - **US4 (P2 — Alteração de Estado)** integra-se sobre `AnuncioDetalhePage` (criada em `T019` da US2) (`T025`–`T027`).
- **Polish (Phase 7)**: Depende da conclusão das histórias US1–US4 (`T028`–`T030`).

### User Story Dependencies

- **US1 (P1)**: Independente após Phase 2 (`AnuncioForm`, `NovoAnuncioPage`, `criarAnuncio`).
- **US2 (P1)**: Independente após Phase 2 para implementação (`buscarAnuncio`, `AnuncioDetalhePage`, `AnuncioEstadoFeedback`).
- **US3 (P2)**: Depende de `T013` (`AnuncioForm`), `T017` (`AnuncioEstadoFeedback`) e `T018` (`buscarAnuncio`).
- **US4 (P2)**: Depende de `T019` (`AnuncioDetalhePage`).

### Parallel Opportunities

- **Phase 1**: `T001` e `T002` podem rodar em paralelo.
- **Phase 2**: `T003`, `T004`, `T005`, `T007`, `T008`, `T009` e `T010` podem rodar todos em paralelo (e `T006` depende apenas de `T002`).
- **Phase 3 (US1) & Phase 4 (US2)**: Após Phase 2, `T011` (`anunciosService` criação) e `T017` (`AnuncioEstadoFeedback`) podem rodar em paralelo; dentro de `anunciosService.ts` e `anunciosSlice.ts`, evite editar o mesmo arquivo em paralelo.
- **Phase 7**: `T028` pode rodar imediatamente após `T027` enquanto se valida `T029` antes da execução final `T030`.

---

## Parallel Example: User Stories (P1 & P2)

```bash
# Phase 2 em paralelo (após T002):
Task: "T003 [P] Validadores e constantes em src/utils/anuncioValidators.ts"
Task: "T004 [P] categoriasService.ts e hooks/useCategorias.ts"
Task: "T005 [P] estadosConservacaoService.ts e hooks/useEstadosConservacao.ts"
Task: "T007 [P] TextAreaField em src/components/ui/TextAreaField/*"
Task: "T008 [P] StatusBadge em src/components/ui/StatusBadge/*"
Task: "T009 [P] PhotoManager em src/components/ui/PhotoManager/*"
Task: "T010 [P] PhotoGallery em src/components/ui/PhotoGallery/*"

# US1 + US2 (arquivos independentes após Phase 2):
Task: "T011 [P] [US1] criarAnuncioApi em src/services/api/anunciosService.ts"
Task: "T017 [P] [US2] AnuncioEstadoFeedback em src/pages/anuncios/AnuncioEstadoFeedback.tsx"

# US3 + US4 (camada de serviço antes da integração na página):
Task: "T021 [P] [US3] editarAnuncioApi em src/services/api/anunciosService.ts"
# após T021:
Task: "T025 [P] [US4] alterarEstadoAnuncioApi em src/services/api/anunciosService.ts"
```

---

## Implementation Strategy

### MVP First (P1: US1 + US2)

1. Concluir **Phase 1: Setup** (`T001`–`T002`).
2. Concluir **Phase 2: Foundational** (`T003`–`T010`) — libera Storybook dos 4 novos componentes, validadores, hooks locais e base do `anunciosSlice`.
3. Concluir **Phase 3: US1 – Criação de Anúncio** (`T011`–`T015`) — primeiro incremento funcional (`/anuncios/novo`).
4. Concluir **Phase 4: US2 – Detalhe do Anúncio** (`T016`–`T020`) — completa o fluxo P1 (criar e visualizar anúncio publicado em `/anuncios/:id`).
5. **STOP and VALIDATE**: Testar criação (venda/doação) e detalhe (dono/não-dono/`404`/rede) contra a API local.

### Incremental Delivery

1. Setup + Foundational → Base pronta + Storybook atualizado.
2. US1 (`/anuncios/novo`) + US2 (`/anuncios/:id`) → Fluxo P1 completo (publicar e visualizar).
3. US3 (`/anuncios/:id/editar`) → Edição de dados e fotos pelo anunciante.
4. US4 (alteração de estado em `/anuncios/:id`) → Ciclo de vida completo do anúncio.
5. Polish (`T028`–`T030`) → Validação das 5 pendências contra a API local, typecheck, build e Storybook.

### Parallel Team Strategy

Com múltiplos integrantes após a conclusão da Phase 2:
- **Pessoa A**: US1 (`T011`–`T015`) e depois US3 (`T021`–`T024`).
- **Pessoa B**: US2 (`T016`–`T020`) e depois US4 (`T025`–`T027`), coordenando edições sequenciais em `anunciosService.ts`, `anunciosSlice.ts` e `AppRouter.tsx`.

---

## Notes

- `[P]` indica tarefas que operam em arquivos distintos sem bloqueio mútuo.
- `[US1]`..`[US4]` vinculam cada tarefa à respectiva História de Usuário em `specs/002-rf03-anuncios/spec.md`.
- As 5 pendências contratuais permanecem isoladas em `src/services/api/anunciosService.ts`, `src/services/api/apiClient.ts` e `src/utils/anuncioValidators.ts` para verificação imediata contra a API local em `T028`.
- Não há tarefas de testes unitários ou E2E nesta lista porque pertencem à Etapa 2 conforme `.specify/memory/constitution.md`.
