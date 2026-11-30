---

description: "Lista de tarefas executáveis para o RF04 (Busca e listagem) reaproveitando a fundação de RF01 e RF03, sem Redux"
---

# Tasks: RF04 – Busca e Listagem

**Input**: Documentos de design em `/specs/003-rf04-busca-listagem/`  
**Prerequisites**: `plan.md` (obrigatório), `spec.md` (obrigatório), `research.md`, `data-model.md`, `contracts/rf04-api.md`, `quickstart.md`

**Tests**: Conforme `.specify/memory/constitution.md`, testes unitários e E2E pertencem à Etapa 2. Na Etapa 1, não são geradas tarefas de suíte automatizada; a validação ocorre via `npm run typecheck`, `npm run build`, Storybook local (`npm run storybook` / `npm run build-storybook`) e cenários ponta a ponta em `quickstart.md`.

**Organization**: Tarefas agrupadas por preparação/fundação (reaproveitando RF01 e RF03) e pelas 3 Histórias de Usuário de `spec.md` em ordem de prioridade (`P1` → `P2`), sem uso de Redux (`src/store/` permanece inalterado).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos distintos, sem dependência de tarefa incompleta na mesma fase)
- **[Story]**: História de usuário correspondente (`US1`, `US2`, `US3`) — usada apenas nas fases de histórias de usuário
- Cada tarefa inclui os caminhos exatos de arquivos

## Path Conventions

- Aplicação SPA React + TypeScript única na raiz do repositório (`src/` e `.storybook/`), reaproveitando a fundação de RF01/RF03 (`src/services/api/apiClient.ts`, `src/services/api/categoriasService.ts`, `src/hooks/useCategorias.ts`, `src/services/api/anunciosService.ts`, `src/types/anuncio.ts`, `src/utils/anuncioValidators.ts`, `src/routes/ProtectedStudentRoute.tsx`, `src/components/layout/StudentShell.tsx` e `src/components/ui/`), mantendo `src/store/` inalterado.

---

## Phase 1: Setup (Shared Integration with RF01/RF03 Foundation)

**Purpose**: Extensão de tipos TypeScript para listagem/busca, destaque visual de navegação no cabeçalho existente e ajuste retrocompatível em `SelectField`

- [X] T001 Estender `src/types/anuncio.ts` adicionando `AnuncianteResumo`, `AnuncioResumo`, `PaginaAnuncioResumo`, `OrdemBusca`, `DirecaoBusca`, `TamanhoPagina` e `BuscaAnunciosParams` citando explicitamente `AnuncianteResumo.id`, `AnuncianteResumo.nome`, `AnuncioResumo.id`, `AnuncioResumo.titulo`, `AnuncioResumo.modalidade`, `AnuncioResumo.preco`, `AnuncioResumo.estado`, `AnuncioResumo.estadoConservacao`, `AnuncioResumo.categoria`, `AnuncioResumo.capaUrl`, `AnuncioResumo.anunciante`, `AnuncioResumo.publicadoEm`, `PaginaAnuncioResumo.itens`, `PaginaAnuncioResumo.pagina`, `PaginaAnuncioResumo.tamanho`, `PaginaAnuncioResumo.total`, `PaginaAnuncioResumo.totalPaginas`, `BuscaAnunciosParams.modalidade`, `BuscaAnunciosParams.categoria`, `BuscaAnunciosParams.precoMin`, `BuscaAnunciosParams.precoMax`, `BuscaAnunciosParams.ordem`, `BuscaAnunciosParams.direcao`, `BuscaAnunciosParams.pagina` e `BuscaAnunciosParams.tamanho` em `specs/003-rf04-busca-listagem/data-model.md` (reaproveitando `Categoria`, `EstadoConservacaoValor`, `ModalidadeAnuncio` e `EstadoAnuncio` já existentes)
- [X] T002 [P] Atualizar a navegação principal em `src/components/layout/StudentShell.tsx` e `src/components/layout/StudentShell.module.css` para utilizar `NavLink` com destaque visual de rota ativa (`aria-current="page"`) nos links `Vendas`, `Doações`, `Novo anúncio` e `Perfil` (sem duplicar botão `"Novo anúncio"` no cabeçalho da listagem)
- [X] T003 [P] Adicionar a prop opcional retrocompatível `includeEmptyOption?: boolean` (padrão `true`) em `src/components/ui/SelectField/SelectField.tsx` (atualizando `src/components/ui/SelectField/SelectField.stories.tsx` com variação sem opção vazia) conforme `specs/003-rf04-busca-listagem/contracts/rf04-api.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Serviço de busca e adaptadores isolados, módulo puro de parsing/normalização da URL e os 3 novos componentes de UI puros documentados no Storybook

**⚠️ CRITICAL**: Nenhuma história de usuário deve iniciar antes da conclusão desta fase

- [X] T004 [P] Estender `src/services/api/anunciosService.ts` adicionando `converterPrecoParaApi`, `converterPrecoDaApi`, `montarQueryBuscaAnuncios`, `normalizarAnuncioResumo`, `normalizarPaginaAnuncios` e `buscarAnuncios` consumindo `GET /anuncios` (`autenticado: true`, com `AbortSignal`, isolando as Pendências 1, 2 e 3) conforme `specs/003-rf04-busca-listagem/contracts/rf04-api.md` e citando `BuscaAnunciosParams.modalidade`, `BuscaAnunciosParams.categoria`, `BuscaAnunciosParams.precoMin`, `BuscaAnunciosParams.precoMax`, `BuscaAnunciosParams.ordem`, `BuscaAnunciosParams.direcao`, `BuscaAnunciosParams.pagina`, `BuscaAnunciosParams.tamanho`, `AnuncioResumo.preco`, `AnuncioResumo.capaUrl` e `PaginaAnuncioResumo.itens`, `PaginaAnuncioResumo.pagina`, `PaginaAnuncioResumo.tamanho`, `PaginaAnuncioResumo.total`, `PaginaAnuncioResumo.totalPaginas` em `specs/003-rf04-busca-listagem/data-model.md`
- [X] T005 [P] Implementar o módulo puro `src/utils/buscaAnunciosUrl.ts` com `parseBuscaUrl`, `criarSearchParamsBusca`, `limparFiltrosSearchParams`, `obterRotuloEstadoConservacao`, `formatarDataPublicacaoPTBR` e `formatarNumeroParaCampoBusca` (reaproveitando `parsePrecoReais` de `src/utils/anuncioValidators.ts`) citando `CriteriosBuscaNormalizados.modalidade`, `CriteriosBuscaNormalizados.categoria`, `CriteriosBuscaNormalizados.precoMin`, `CriteriosBuscaNormalizados.precoMax`, `CriteriosBuscaNormalizados.ordem`, `CriteriosBuscaNormalizados.direcao`, `CriteriosBuscaNormalizados.pagina`, `CriteriosBuscaNormalizados.tamanho`, `ResultadoParseBuscaUrl.criterios`, `ResultadoParseBuscaUrl.precisaSubstituirUrl`, `ResultadoParseBuscaUrl.searchParamsNormalizados` e `ResultadoParseBuscaUrl.faixaPrecoInvertida` em `specs/003-rf04-busca-listagem/data-model.md`
- [X] T006 [P] Implementar o componente puro de UI `AnuncioCard` (renderizando `<article>` sem links/botões aninhados, tratamento de `capaUrl` ausente/falha em `onError` com fallback `"Foto indisponível"` resetado ao mudar `capaUrl`, preço opcional para vendas, `StatusBadge` para estado de conservação, categoria, anunciante e data formatada) com CSS Modules e stories no Storybook conforme `specs/003-rf04-busca-listagem/contracts/rf04-api.md` em `src/components/ui/AnuncioCard/AnuncioCard.tsx`, `src/components/ui/AnuncioCard/AnuncioCard.module.css` e `src/components/ui/AnuncioCard/AnuncioCard.stories.tsx`
- [ ] T007 [P] Implementar o componente puro de UI `Pagination` (resumo de página e total, botões `Anterior`/`Próxima`, páginas numeradas com janela/reticências e suporte a `desabilitada`) com CSS Modules e stories no Storybook conforme `specs/003-rf04-busca-listagem/contracts/rf04-api.md` em `src/components/ui/Pagination/Pagination.tsx`, `src/components/ui/Pagination/Pagination.module.css` e `src/components/ui/Pagination/Pagination.stories.tsx`
- [ ] T008 [P] Implementar o componente puro de UI `EmptyState` (título, descrição e ação opcional via `ReactNode`, sem acoplamento a Router/API) com CSS Modules e stories no Storybook conforme `specs/003-rf04-busca-listagem/contracts/rf04-api.md` em `src/components/ui/EmptyState/EmptyState.tsx`, `src/components/ui/EmptyState/EmptyState.module.css` e `src/components/ui/EmptyState/EmptyState.stories.tsx`

**Checkpoint**: Fundação do RF04 pronta — `npm run typecheck`, `npm run build` e `npm run build-storybook` devem compilar com os 3 novos componentes de UI puros documentados no Storybook.

---

## Phase 3: User Story 1 – Listagem Paginada de Vendas e Doações e Abertura do Anúncio (Priority: P1) 🎯 MVP

**Goal**: Permitir que estudantes autenticados acessem `/` (redirecionando para `/vendas`), `/vendas` e `/doacoes`, visualizando em estado local (sem Redux) apenas anúncios ativos da respectiva modalidade ordenados pelos mais recentes primeiro, com paginação tradicional (`5`, `10`, `25`, `50`, padrão `10`), navegação pelo `StudentShell`, estado vazio sem filtros com atalho para `/anuncios/novo`, estados de carregamento/erro independentes e abertura de `/anuncios/:id` ao clicar em qualquer cartão.

**Independent Test**: Acessar `/`, `/vendas` e `/doacoes` com sessão de estudante ativa, confirmando redirecionamento de `/` para `/vendas`, exibição exclusiva de anúncios ativos da modalidade em ordem decrescente de data (`tamanho=10`), troca de página e de tamanho (`5`, `10`, `25`, `50`) sem salto para tela vazia, clique em um cartão abrindo `/anuncios/:id`, exibição do estado vazio sem filtros com atalho para `/anuncios/novo` e fallback visual de foto indisponível.

### Implementation for User Story 1

- [ ] T009 [US1] Implementar o hook local `useBuscaAnuncios` (sem Redux) em `src/hooks/useBuscaAnuncios.ts` gerenciando `UseBuscaAnunciosState.resultado`, `UseBuscaAnunciosState.carregandoInicial`, `UseBuscaAnunciosState.atualizando`, `UseBuscaAnunciosState.erro` e `UseBuscaAnunciosState.recarregar` conforme `specs/003-rf04-busca-listagem/data-model.md`, com `AbortController` + contador monotônico `requestIdRef` (Risco 1), limpeza imediata de `resultado` ao trocar modalidade (Risco 3), callback de correção de página fora do limite (`pagina > totalPaginas` ou `total === 0 && pagina > 1`) sem gravar payload vazio intermediário (Risco 2) e descarte de erro `401` tratado pelo `apiClient` (Risco 5)
- [ ] T010 [US1] Implementar a base da página compartilhada `ListagemAnunciosPage` em `src/pages/anuncios/ListagemAnunciosPage.tsx` e `src/pages/anuncios/ListagemAnunciosPage.module.css` consumindo `useBuscaAnuncios` para renderizar `LoadingSpinner` na carga inicial, grade anterior atenuada (`aria-busy="true"`) durante `atualizando` (Risco 3), `AlertMessage` com `"Tentar novamente"` em erro da listagem, grade de `<Link to="/anuncios/:id">` envolvendo `AnuncioCard` (preço formatado com `formatarPrecoBRL` apenas em `venda`, omitido em `doacao`, sem links aninhados), seletor de `tamanho` (`5`, `10`, `25`, `50` com `SelectField includeEmptyOption={false}`), `Pagination` desabilitada durante `atualizando` e `EmptyState` sem filtros (`"Nenhum anúncio publicado nesta modalidade"` com link para `/anuncios/novo`), sem duplicar botão `"Novo anúncio"` no cabeçalho da listagem
- [ ] T011 [P] [US1] Criar os wrappers finos `VendasPage` (`modalidade="venda"`) em `src/pages/anuncios/VendasPage.tsx` e `DoacoesPage` (`modalidade="doacao"`) em `src/pages/anuncios/DoacoesPage.tsx`
- [ ] T012 [US1] Substituir `<VendasPlaceholderPage />` (`/vendas`) e `<EmConstrucaoPage titulo="Doações" />` (`/doacoes`) por `<VendasPage />` e `<DoacoesPage />` em `src/routes/AppRouter.tsx` (mantendo `/` → `<Navigate to="/vendas" replace />` dentro de `ProtectedStudentRoute` + `StudentShell`) e remover o arquivo provisório `src/pages/vendas/VendasPlaceholderPage.tsx`

**Checkpoint**: User Story 1 (P1) funcional e validável de forma independente como MVP completo de listagem paginada e abertura de anúncios.

---

## Phase 4: User Story 2 – Filtros e Ordenação de Anúncios (Priority: P2)

**Goal**: Permitir filtrar `/vendas` por categoria dinâmica (`GET /categorias`) e faixa de preço em reais (`precoMin`/`precoMax` com `"Aplicar"`/`Enter`) além de ordenar por `data` ou `preco` (`asc`/`desc`), e permitir filtrar `/doacoes` por categoria e ordenar apenas por `data` (`asc`/`desc`), sempre voltando `pagina` para `1`, com `"Limpar filtros"` preservando ordenação/tamanho, estado vazio diferenciado para filtros ativos e carregamento/erro de categorias independente da listagem.

**Independent Test**: Em `/vendas`, validar carregamento dinâmico de categorias (`GET /categorias`), aplicação imediata de categoria/ordenação/direção retornando à página `1`, digitação de faixa de preço com `,` ou `.` aplicada em `"Aplicar"`/`Enter`, botão `"Limpar filtros"` limpando categoria e preço mantendo ordenação e tamanho, estado vazio com filtros exibindo `"Nenhum anúncio encontrado para os filtros aplicados"` e falha isolada de `GET /categorias` sem bloquear a listagem; em `/doacoes`, validar ausência de preço e ordenação por preço.

### Implementation for User Story 2

- [ ] T013 [US2] Integrar o hook reaproveitado `useCategorias()` (`src/hooks/useCategorias.ts`) na barra de filtros de `src/pages/anuncios/ListagemAnunciosPage.tsx` e `src/pages/anuncios/ListagemAnunciosPage.module.css`, exibindo seletor dinâmico de categoria por `slug` com aplicação imediata (redefinindo `pagina` para `1`), tratamento independente de carregamento/vazio e aviso de erro próprio com `"Tentar novamente"` quando `GET /categorias` falhar sem bloquear a visualização, ordenação ou paginação da listagem
- [ ] T014 [US2] Implementar na barra de filtros de `src/pages/anuncios/ListagemAnunciosPage.tsx` e `src/pages/anuncios/ListagemAnunciosPage.module.css` os controles de ordenação (`ordem`: `'data'` ou `'preco'` em vendas e apenas `'data'` em doações; `direcao`: `'asc'` ou `'desc'` com padrão `'desc'` para `data` e `'asc'` para `preco`, aplicando imediatamente com retorno à página `1` via `SelectField includeEmptyOption={false}`) e o formulário local da faixa de preço exclusiva de `/vendas` (`precoMinInput` e `precoMaxInput` aceitando `,` ou `.` via `parsePrecoReais`, aplicados ao clicar em `"Aplicar"` ou pressionar `Enter`, com retorno à página `1` e validação de valores inválidos)
- [ ] T015 [US2] Implementar a ação `"Limpar filtros"` (usando `limparFiltrosSearchParams` para limpar `categoria`, `precoMin` e `precoMax`, retornar `pagina` para `1` e preservar `ordem`, `direcao` e `tamanho`) na barra de filtros e no `EmptyState` diferenciado para filtros ativos (`"Nenhum anúncio encontrado para os filtros aplicados"`) em `src/pages/anuncios/ListagemAnunciosPage.tsx`

**Checkpoint**: User Stories 1 e 2 funcionais — listagem paginada, filtros dinâmicos, faixa de preço e ordenação por modalidade totalmente operacionais.

---

## Phase 5: User Story 3 – Compartilhamento e Restauração da Busca a partir da URL (Priority: P2)

**Goal**: Garantir sincronização bidirecional fiel entre controles da interface e a query string da URL (`categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina`, `tamanho`), suporte completo a compartilhamento, recarregamento e histórico do navegador (incluindo retorno de `/anuncios/:id`), normalização via `replace` de parâmetros inválidos ou exclusivos de vendas em `/doacoes` e avisos claros em português para faixa invertida e categoria inexistente (após carregar categorias).

**Independent Test**: Abrir diretamente `/vendas?categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=2&tamanho=25`, recarregar, navegar até `/anuncios/:id` e clicar em Voltar confirmando restauração fiel; abrir URLs com `ordem=preco` sem `direcao`, parâmetros inválidos (`pagina=999`, `tamanho=99`, `precoMin=-5`, faixa invertida, `categoria=inexistente`) e parâmetros de venda em `/doacoes`, verificando normalização via `replace`, ausência de tela vazia intermediária e exibição correta dos avisos.

### Implementation for User Story 3

- [ ] T016 [US3] Consolidar a sincronização bidirecional completa com `useSearchParams` em `src/pages/anuncios/ListagemAnunciosPage.tsx`, garantindo restauração fiel dos controles (incluindo ressincronização de `precoMinInput`/`precoMaxInput` ao navegar pelo histórico ou recarregar, ex.: `/vendas?categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=2&tamanho=25`), normalização automática via `setSearchParams(..., { replace: true })` para parâmetros inválidos, parâmetros de preço/`ordem=preco` em `/doacoes` e ajuste pós-resposta de página acima do total, mantendo navegação padrão (`push`) nas ações intencionais do estudante
- [ ] T017 [US3] Implementar os avisos contextuais de URL inconsistente em `src/pages/anuncios/ListagemAnunciosPage.tsx`: exibir `AlertMessage` (`variant="warning"`) em português para faixa de preço invertida (`ResultadoParseBuscaUrl.faixaPrecoInvertida`, evitando disparar busca inválida) e exibir `AlertMessage` (`variant="warning"`) em português para `categoria` inexistente na URL **somente após** `useCategorias()` concluir com sucesso (`!carregando && erro === null`), mantendo a listagem operando com o filtro da URL e sem aviso falso quando `GET /categorias` falhar

**Checkpoint**: Todas as 3 histórias de usuário do RF04 completas, sincronizadas com a URL e independentemente validáveis.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação final de compilação, aderência à constituição, validação no Storybook e execução do roteiro de validação contra a API local

- [ ] T018 [P] Validar tipagem estrita, build de produção e build do Storybook executando `npm run typecheck`, `npm run build` e `npm run build-storybook` na raiz do repositório, confirmando ausência de `any`, `src/store/` inalterado (sem Redux no RF04) e aderência integral a `specs/003-rf04-busca-listagem/plan.md`
- [ ] T019 Verificar as 5 pendências contratuais contra a API local (`http://localhost:8080`) e executar todos os cenários manuais (rotas, exemplo oficial do professor, URLs inválidas, página acima do total sem piscar vazio, falha independente de categorias, foto expirada, `401` via `apiClient` e Storybook) descritos em `specs/003-rf04-busca-listagem/quickstart.md`, aplicando ajustes apenas nas funções adaptadoras isoladas de `src/services/api/anunciosService.ts` ou `src/services/api/apiClient.ts`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências externas ao RF01/RF03 — `T001` inicia imediatamente; `T002` e `T003` podem rodar em paralelo com `T001`.
- **Foundational (Phase 2)**: `T004` depende de `T001` (novos tipos em `src/types/anuncio.ts`). `T005`, `T006`, `T007` e `T008` podem rodar em paralelo entre si e após `T001`/`T003`. **Bloqueia todas as histórias de usuário**.
- **User Story 1 (Phase 3 – P1 🎯 MVP)**: Depende da Phase 2. Sequência interna: `T009` → `T010` → (`T011` `[P]`) → `T012`.
- **User Story 2 (Phase 4 – P2)**: Depende de `T010` (base da página `ListagemAnunciosPage.tsx`) e reutiliza `useCategorias.ts`. Sequência interna: `T013` → `T014` → `T015`.
- **User Story 3 (Phase 5 – P2)**: Depende de `T010` e integra-se com os controles de `T013`–`T015` e `T005`. Sequência interna: `T016` → `T017`.
- **Polish (Phase 6)**: `T018` e `T019` dependem da conclusão das Phases 3 a 5.

### User Story Dependencies

- **US1 (P1)**: Independente das demais histórias; entrega o MVP mínimo navegável (`/`, `/vendas`, `/doacoes`, paginação, estado vazio sem filtros e abertura de `/anuncios/:id`).
- **US2 (P2)**: Estende a página compartilhada criada em `US1` adicionando barra de filtros dinâmicos, ordenação e `"Limpar filtros"`, sem depender de `US3`.
- **US3 (P2)**: Completa o contrato de sincronização bidirecional e avisos/normalizações avançadas sobre a base de `US1` e `US2`.

### Parallel Opportunities

- **Phase 1**: `T001`, `T002` e `T003` atuam em arquivos distintos e podem ser executadas em paralelo.
- **Phase 2**: Após `T001`, `T004`, `T005`, `T006`, `T007` e `T008` atuam em arquivos independentes e podem ser executadas em paralelo.
- **Phase 3 (US1)**: `T011` (`VendasPage` e `DoacoesPage`) pode ser criada em paralelo após definição das props de `ListagemAnunciosPage` (`T010`).

---

## Parallel Example: Foundational & User Stories

```text
# Phase 1 em paralelo:
T001 -> src/types/anuncio.ts
T002 -> src/components/layout/StudentShell.tsx (.module.css)
T003 -> src/components/ui/SelectField/SelectField.tsx (.stories.tsx)

# Phase 2 em paralelo (após T001):
T004 -> src/services/api/anunciosService.ts
T005 -> src/utils/buscaAnunciosUrl.ts
T006 -> src/components/ui/AnuncioCard/*
T007 -> src/components/ui/Pagination/*
T008 -> src/components/ui/EmptyState/*
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir Phase 1 (`T001`–`T003`) e Phase 2 (`T004`–`T008`).
2. Concluir Phase 3 (`T009`–`T012`).
3. **PARAR E VALIDAR (US1)**: confirmar compilação (`npm run typecheck`, `npm run build`, `npm run build-storybook`) e testar `/`, `/vendas`, `/doacoes`, paginação, estado vazio sem filtros e navegação para `/anuncios/:id`.

### Incremental Delivery

1. **Setup + Foundational** → Tipos, serviço, utilitário de URL e 3 componentes puros no Storybook prontos.
2. **User Story 1 (P1)** → MVP entregando listagem paginada real de vendas e doações sem Redux.
3. **User Story 2 (P2)** → Filtros dinâmicos de categoria, faixa de preço em vendas, ordenação e `"Limpar filtros"`.
4. **User Story 3 (P2)** → Restauração/compartilhamento por URL, normalizações via `replace` e avisos de inconsistência.
5. **Polish** → Validação estrita de builds e checagem das 5 pendências e cenários do `quickstart.md` na API local.

---

## Notes

- **Sem Redux no RF04**: `src/store/` permanece inalterado; query string é a fonte da verdade e estado da listagem reside em `useBuscaAnuncios`.
- **5 Riscos Técnicos endereçados**: respostas fora de ordem (`T009`), página acima do total sem tela vazia intermediária (`T009`, `T016`), transição entre páginas mantendo grade anterior (`T009`, `T010`), expiração de 1 hora/fallback de foto sem persistência (`T006`) e tratamento de `401` centralizado no `apiClient` (`T009`).
- **5 Pendências da API local isoladas**: verificação final em `T019` concentrada em `anunciosService.ts`, `buscaAnunciosUrl.ts`, `useBuscaAnuncios.ts` e `apiClient.ts`.
