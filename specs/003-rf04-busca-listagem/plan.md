# Plano Técnico de Implementação: RF04 – Busca e Listagem

**Branch**: `003-rf04-busca-listagem` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

**Input**: Especificação clarificada do RF04 em [spec.md](spec.md), constituição do projeto em [.specify/memory/constitution.md](../../.specify/memory/constitution.md), contrato da API em [docs/open-api.json](../../docs/open-api.json), decisões do backend em [docs/backend.md](../../docs/backend.md), schema em [docs/api/V1__schema.sql](../../docs/api/V1__schema.sql) e escopo da Etapa 1 em [docs/etapa-1.md](../../docs/etapa-1.md).

---

## Summary

Este plano define o desenho técnico do **RF04 – Busca e Listagem** do Marketplace IFPB Cajazeiras, **reaproveitando integralmente a fundação construída no RF01 e no RF03** (`apiClient`, `tokenStorage`, `store`, guardas de rota, `StudentShell`, `categoriasService`, `useCategorias`, tipos/serviço de anúncio, `anuncioValidators` e os componentes de UI existentes) e substituindo as páginas provisórias de `/vendas` (`VendasPlaceholderPage`) e `/doacoes` (`EmConstrucaoPage`) pelas páginas reais dentro da proteção de estudante, mantendo `/` redirecionando para `/vendas`.

Em estrita conformidade com `docs/etapa-1.md` e com a Constituição, **o RF04 não utiliza Redux**: a query string da URL (`useSearchParams` com os parâmetros `categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina` e `tamanho`) é a fonte única da verdade dos critérios de busca, enquanto o hook local `useBuscaAnuncios` mantém os resultados (`PaginaAnuncioResumo` com `{ itens, pagina, tamanho, total, totalPaginas }`) e os estados de carregamento/erro exclusivamente em estado local da página.

Apenas **3 novos componentes de UI puros** (`AnuncioCard`, `Pagination` e `EmptyState`) são adicionados em `src/components/ui/` e documentados no Storybook (além de um ajuste retrocompatível em `SelectField`). Os **5 riscos técnicos** (respostas fora de ordem, página acima do total sem tela vazia intermediária, transição entre páginas, URLs assinadas de foto válidas por 1 hora e tratamento de `401` pelo `apiClient`) são tratados diretamente na arquitetura, e as **5 pendências contratuais** para verificação contra a API local ficam isoladas em `anunciosService.ts`, `buscaAnunciosUrl.ts`, `useBuscaAnuncios.ts` e `apiClient.ts`. Não são criadas tarefas (`tasks.md`) nem testes automatizados (Etapa 2).

---

## Technical Context

**Language/Version**: TypeScript `5.8.3` (`strict: true`, proibido `any` sem justificativa) + React `19.1.0`  
**Primary Dependencies**: `react`, `react-dom`, `react-router-dom` (`7.6.0`), `@reduxjs/toolkit` (`2.8.0`), `react-redux` (`9.2.0`), `vite` (`6.3.5`), `@storybook/react-vite` (`8.6.14`) — todas já instaladas no projeto  
**Storage**: Nenhum armazenamento persistente novo no navegador; URLs assinadas de fotos (validade de 1 hora) ficam apenas em memória; filtros, ordenação e paginação ficam exclusivamente na URL (query string)  
**Testing**: Etapa 1 utiliza checagem de tipos (`npm run typecheck`), build de produção (`npm run build`), build do Storybook (`npm run build-storybook`) e roteiro de validação manual em [quickstart.md](quickstart.md); testes automatizados pertencem à Etapa 2 conforme a constituição  
**Target Platform**: Navegadores web modernos (SPA client-side)  
**Project Type**: Aplicação web somente frontend (React + TypeScript + CSS Modules)  
**Performance Goals**: Cancelamento imediato de buscas anteriores em voo (`AbortController`) + descarte por `requestId` para impedir respostas fora de ordem; manutenção da grade anterior com feedback discreto durante paginação para evitar saltos de layout  
**Constraints**:
- Usar exclusivamente os 2 endpoints do contrato para RF04: `GET /anuncios` (busca) e `GET /categorias` (lista de categorias)
- Não usar Redux para busca ou listagem; `src/store/` permanece inalterado
- Reaproveitar `apiClient`, `categoriasService`, `useCategorias`, `anunciosService`, tipos em `src/types/anuncio.ts`, `formatarPrecoBRL`/`parsePrecoReais`, guardas de rota e `StudentShell` sem recriá-los
- Respeitar integralmente todas as decisões do `/speckit-clarify` (normalização via `replace`, avisos diferenciados, aplicação imediata vs. `"Aplicar"`/`Enter` no preço, `"Limpar filtros"` mantendo ordenação/tamanho, estados vazios diferenciados, erro/carregamento independentes entre listagem e categorias, e ausência de botão `"Novo anúncio"` duplicado dentro da listagem)
- Interface, rótulos e mensagens 100% em português; CSS Modules próprios sem biblioteca de componentes pronta
- Não criar `tasks.md` nem testes automatizados neste plano

**Scale/Scope**: 2 rotas reais protegidas (`/vendas` e `/doacoes`) + redirect `/ → /vendas`, 1 módulo utilitário de URL, 1 hook local de busca, extensão do serviço/tipos existentes, páginas finas sobre base compartilhada, ajuste pontual em `StudentShell` e `SelectField`, e 3 novos componentes de UI puros documentados no Storybook

---

## Constitution Check

*GATE: Verificação pré-design e pós-design em conformidade com [.specify/memory/constitution.md](../../.specify/memory/constitution.md).*

| Princípio / Regra | Verificação Pré-Design e Pós-Design | Status |
| --- | --- | --- |
| **I. Natureza Frontend-Only** | Escopo estritamente no frontend React (`src/`); nenhuma alteração no backend local em `http://localhost:8080` | PASS |
| **II. Stack Obrigatória e UI Própria** | React + TypeScript, React Router (`useSearchParams`), CSS Modules próprios sem biblioteca pronta, Storybook para os 3 novos componentes de UI puros | PASS |
| **III. Gestão de Estado e Chamadas à API** | Zero uso de Redux no RF04; URL é a fonte da verdade e resultados/loading/erro ficam em hook local (`useBuscaAnuncios`), com categorias carregadas independentemente em `useCategorias` | PASS |
| **IV. Backend como Contrato** | Consome exclusivamente `GET /anuncios` e `GET /categorias` de `docs/open-api.json`; paginação `{ itens, pagina, tamanho, total, totalPaginas }` conforme `docs/backend.md`; categorias dinâmicas; 5 pendências isoladas em serviços/utilitário sem presunção | PASS |
| **V. Controle de Acesso e Rotas** | `/`, `/vendas` e `/doacoes` protegidas por `ProtectedStudentRoute` + `StudentShell`; acesso sem sessão preserva URL + query string para retorno pós-login | PASS |
| **Escopo por Etapa** | Entrega exclusivamente RF04 (Etapa 1). Busca por texto livre, RF02, RF03, RF05 (favoritos nos cards) e testes automatizados não são incluídos | PASS |
| **Qualidade** | `strict: true` sem `any`; mitigação dos 5 riscos técnicos; estados de carregamento, erro, vazio e foto indisponível explícitos; componentes de UI puros; 100% em português | PASS |

---

## Reaproveitamento da Fundação RF01 e RF03

Os seguintes módulos existentes **não serão recriados**, sendo reutilizados diretamente (com ajustes estritamente pontuais onde indicado):

1. **`src/services/api/apiClient.ts`** *(sem alteração estrutural)*: já injeta `Authorization: Bearer <token>`, encaminha `signal?: AbortSignal`, normaliza respostas de erro (`normalizarErroApi`) e aciona `config.onSessaoExpirada()` em respostas `401`.
2. **`src/services/api/categoriasService.ts` e `src/hooks/useCategorias.ts`** *(reutilizados sem alteração)*: fornecem dinamicamente a lista oficial de categorias (`Categoria[]`) com carregamento, erro e `recarregar` independentes da listagem.
3. **`src/services/api/anunciosService.ts` e `src/types/anuncio.ts`** *(estendidos no próprio arquivo)*: recebem `buscarAnuncios`, funções adaptadoras de query/preço/normalização e os tipos `AnuncianteResumo`, `AnuncioResumo`, `PaginaAnuncioResumo`, `OrdemBusca`, `DirecaoBusca`, `TamanhoPagina` e `BuscaAnunciosParams`, mantendo intactas todas as operações do RF03.
4. **`src/utils/anuncioValidators.ts`** *(reutilizado sem alteração)*: `formatarPrecoBRL` (usa `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`) e `parsePrecoReais` (aceita inteiros e decimais com vírgula ou ponto).
5. **`src/store/`** *(intocado)*: nenhum novo slice ou thunk é criado; o RF04 não usa Redux.
6. **`src/routes/ProtectedStudentRoute.tsx` e `src/routes/AppRouter.tsx`**: `ProtectedStudentRoute` já preserva `${location.pathname}${location.search}` no redirecionamento para `/login`. Em `AppRouter.tsx`, substituir apenas `<VendasPlaceholderPage />` (`/vendas`) e `<EmConstrucaoPage titulo="Doações" />` (`/doacoes`) por `<VendasPage />` e `<DoacoesPage />`, mantendo `<Route path="/" element={<Navigate to="/vendas" replace />} />`, e excluir `src/pages/vendas/VendasPlaceholderPage.tsx`.
7. **`src/components/layout/StudentShell.tsx` e `.module.css`** *(ajuste pontual)*: o cabeçalho já contém os links `Vendas`, `Doações`, `Novo anúncio` e `Perfil`. Converter os itens de navegação para `NavLink` com estado ativo visual (`aria-current="page"`), oferecendo navegação clara entre `/vendas`, `/doacoes` e `/anuncios/novo` **sem duplicar botão de "Novo anúncio"** dentro do cabeçalho da listagem.
8. **`src/components/ui/`**: reutilizar `Button`, `TextField`, `AlertMessage`, `LoadingSpinner`, `StatusBadge` e `SelectField` (acrescentando apenas a prop opcional retrocompatível `includeEmptyOption?: boolean`, padrão `true`, para seletores sem opção vazia como ordenação, direção e tamanho).

---

## Arquitetura do RF04 e Fluxos Principais

### 1. URL como Fonte Única da Verdade (`src/utils/buscaAnunciosUrl.ts`)
- Centraliza parsing, validação, normalização e atualização da query string (`categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina`, `tamanho`).
- **Padrões e regras**:
  - `tamanho`: aceita apenas `5`, `10`, `25`, `50` (padrão `10`).
  - `pagina`: inteiro `>= 1` (padrão `1`).
  - `ordem`: `'data'` ou `'preco'` em `/vendas` (padrão `'data'`).
  - `direcao`: `'asc'` ou `'desc'` (`'desc'` quando `ordem` ausente ou `'data'`; `'asc'` quando `ordem === 'preco'` e `direcao` ausente).
  - Em `/doacoes`: `precoMin`, `precoMax` e `ordem=preco` são ignorados e removidos da URL.
  - Preço aceita `,` ou `.` na digitação (`parsePrecoReais`) e grava número limpo com `.` na URL (`10`, `10.5`).
  - Toda normalização automática usa `setSearchParams(..., { replace: true })`; ações explícitas do estudante usam histórico normal (`push`) para preservar Voltar/Avançar.
  - Mudar `categoria`, `precoMin`/`precoMax`, `"Limpar filtros"`, `ordem`, `direcao` ou `tamanho` sempre redefine `pagina` para `1`. `"Limpar filtros"` remove `categoria`, `precoMin` e `precoMax` e preserva `ordem`, `direcao` e `tamanho`.

### 2. Busca Local e Independência de Categorias (`useBuscaAnuncios` + `useCategorias`)
- `useBuscaAnuncios` recebe os critérios normalizados da URL e executa `GET /anuncios`, mantendo `{ resultado, carregandoInicial, atualizando, erro, recarregar }` em estado local.
- `useCategorias` executa `GET /categorias` em paralelo e de forma independente no filtro:
  - Se `GET /categorias` falhar, o seletor mostra erro próprio com `"Tentar novamente"`, **não bloqueia** a listagem, ordenação ou paginação, e **não** exibe aviso de categoria inexistente (a listagem continua utilizando normalmente o `categoria` da URL).
  - O aviso de categoria inexistente (`AlertMessage variant="warning"`) aparece **somente depois** que `useCategorias` carregar com sucesso e o `slug` da URL não constar na lista retornada.
- Faixa de preço invertida (`precoMin > precoMax`): mantém os valores digitados visíveis para correção, não consulta a API com intervalo inválido e exibe aviso claro em português.

### 3. Tratamento dos 5 Riscos Técnicos
1. **Respostas fora de ordem**: `AbortController` passado até `fetch` + contador monotônico `requestIdRef` em `useBuscaAnuncios`; respostas/erros de requisições abortadas ou obsoletas são descartados.
2. **Página acima do total sem tela vazia intermediária**: ao receber resposta com `totalPaginas > 0 && paginaSolicitada > totalPaginas`, não atualizar `resultado` com `itens: []`; manter estado em carregamento/transição e substituir a URL com `{ replace: true }` para `pagina = totalPaginas` (e quando `total === 0 && paginaSolicitada > 1`, normalizar para `pagina = 1` com `{ replace: true }`).
3. **Carregamento da página seguinte**: enquanto `resultado !== null` na mesma modalidade, manter a grade anterior visível com `aria-busy="true"`, opacidade atenuada, texto `"Atualizando resultados..."` e paginação desabilitada; ao trocar entre `/vendas` e `/doacoes`, limpar `resultado` imediatamente para evitar exibir itens da modalidade anterior.
4. **Expiração de 1 hora e falha de foto**: `capaUrl` não é persistida em storage/URL; `AnuncioCard` trata `capaUrl` ausente ou evento `onError` exibindo fallback `"Foto indisponível"` sem quebrar o layout da grade.
5. **Sessão expirada (`401`)**: tratada exclusivamente por `apiClient` (`onSessaoExpirada()` → redirect em `ProtectedStudentRoute` preservando URL + query string); `useBuscaAnuncios` ignora `erro.status === 401` para não exibir banner de erro da listagem antes do redirecionamento.

### 4. Composição das Páginas e Cabeçalho
- Uma base compartilhada (`src/pages/anuncios/ListagemAnunciosPage.tsx` + `.module.css`) parametrizada por `modalidade: 'venda' | 'doacao'`, exposta pelas páginas finas `VendasPage` (`/vendas`) e `DoacoesPage` (`/doacoes`) — evitando duplicação entre telas.
- `AnuncioCard` não possui links/botões internos; a página envolve cada cartão com `<Link to={`/anuncios/${item.id}`}>` garantindo clique em qualquer parte sem links aninhados.
- `StudentShell` concentra a navegação `Vendas`, `Doações` e `Novo anúncio`, sem duplicar botão de criação de anúncio no cabeçalho interno da listagem.
- Estados vazios diferenciados via `EmptyState`:
  - Sem filtros: `"Nenhum anúncio publicado nesta modalidade"` + atalho para `/anuncios/novo`.
  - Com filtros: `"Nenhum anúncio encontrado para os filtros aplicados"` + botão `"Limpar filtros"`.

### 5. Isolamento das 5 Pendências Contratuais da API Local
Todas as verificações na implementação contra `http://localhost:8080` permanecem isoladas em pontos únicos (detalhados em [contracts/rf04-api.md](contracts/rf04-api.md#3-contrato-da-camada-de-serviços-e-isolamento-das-pendências)):
1. Nomes dos query params → `montarQueryBuscaAnuncios` (`anunciosService.ts`).
2. Reais vs. centavos → `converterPrecoParaApi` / `converterPrecoDaApi` (`anunciosService.ts`).
3. Campos dos itens → `normalizarAnuncioResumo` / `normalizarPaginaAnuncios` (`anunciosService.ts`).
4. Resposta a valores inválidos (`400` vs. correção automática) → `buscaAnunciosUrl.ts` + `useBuscaAnuncios.ts`.
5. Payload de erro → `normalizarErroApi` (`apiClient.ts`).

---

## Storybook (Apenas Novos Componentes de UI Puros)

Documentar em `src/components/ui/` apenas os **3 novos componentes puros** necessários ao RF04, sem lógica de API, Redux ou dependência de roteamento:
- `AnuncioCard` (`AnuncioCard.tsx`, `AnuncioCard.module.css`, `AnuncioCard.stories.tsx`)
- `Pagination` (`Pagination.tsx`, `Pagination.module.css`, `Pagination.stories.tsx`)
- `EmptyState` (`EmptyState.tsx`, `EmptyState.module.css`, `EmptyState.stories.tsx`)

---

## Project Structure

### Documentation (this feature)

```text
specs/003-rf04-busca-listagem/
├── plan.md                   # Este arquivo (/speckit-plan)
├── research.md               # Fase 0: reaproveitamento, 5 riscos técnicos, 5 pendências e decisões
├── data-model.md             # Fase 1: DTOs, regras da URL, estado local sem Redux e formatação
├── quickstart.md             # Fase 1: roteiro de validação contra API local e Storybook
├── contracts/
│   └── rf04-api.md           # Fase 1: contrato GET /anuncios + GET /categorias, URL e UI props
├── checklists/
│   └── requirements.md       # Checklist da especificação (16/16 aprovado)
└── spec.md                   # Especificação clarificada do RF04
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── layout/
│   │   ├── StudentShell.tsx                  # [ajustado] NavLink com estado ativo (sem duplicar botão na listagem)
│   │   └── StudentShell.module.css           # [ajustado] destaque visual do link ativo
│   └── ui/
│       ├── AlertMessage/                     # [existente] reaproveitado
│       ├── Button/                           # [existente] reaproveitado
│       ├── LoadingSpinner/                   # [existente] reaproveitado
│       ├── PhotoGallery/                     # [existente - RF03]
│       ├── PhotoManager/                     # [existente - RF03]
│       ├── SelectField/                      # [ajustado] prop opcional includeEmptyOption
│       ├── StatusBadge/                      # [existente - RF03] reaproveitado no card
│       ├── TextAreaField/                    # [existente - RF03]
│       ├── TextField/                        # [existente] reaproveitado na faixa de preço
│       ├── AnuncioCard/                      # [novo - Storybook] cartão puro de anúncio
│       │   ├── AnuncioCard.tsx
│       │   ├── AnuncioCard.module.css
│       │   └── AnuncioCard.stories.tsx
│       ├── EmptyState/                       # [novo - Storybook] estado vazio reutilizável
│       │   ├── EmptyState.tsx
│       │   ├── EmptyState.module.css
│       │   └── EmptyState.stories.tsx
│       └── Pagination/                       # [novo - Storybook] paginação tradicional acessível
│           ├── Pagination.tsx
│           ├── Pagination.module.css
│           └── Pagination.stories.tsx
├── hooks/
│   ├── useCategorias.ts                      # [existente - RF03] reaproveitado sem alterações
│   └── useBuscaAnuncios.ts                   # [novo] busca local sem Redux (AbortController + requestId)
├── pages/
│   ├── anuncios/
│   │   ├── AnuncioDetalhePage.tsx            # [existente - RF03] destino ao clicar no cartão
│   │   ├── EditarAnuncioPage.tsx             # [existente - RF03]
│   │   ├── NovoAnuncioPage.tsx               # [existente - RF03] atalho de estado vazio/cabeçalho
│   │   ├── ListagemAnunciosPage.tsx          # [novo] orquestração compartilhada de busca, filtros e paginação
│   │   ├── ListagemAnunciosPage.module.css   # [novo] layout responsivo da barra de filtros e grade
│   │   ├── VendasPage.tsx                    # [novo] wrapper de modalidade 'venda' (/vendas)
│   │   └── DoacoesPage.tsx                   # [novo] wrapper de modalidade 'doacao' (/doacoes)
│   └── vendas/
│       └── VendasPlaceholderPage.tsx         # [removido] substituído por VendasPage
├── routes/
│   ├── ProtectedStudentRoute.tsx             # [existente] preserva query string no redirect para /login
│   └── AppRouter.tsx                         # [ajustado] /vendas -> VendasPage e /doacoes -> DoacoesPage
├── services/
│   └── api/
│       ├── apiClient.ts                      # [existente] trata 401 e normaliza erros
│       ├── categoriasService.ts              # [existente - RF03] GET /categorias
│       └── anunciosService.ts                # [estendido] adiciona buscarAnuncios e adaptadores isolados
├── store/                                    # [inalterado] não usar Redux no RF04
├── types/
│   └── anuncio.ts                            # [estendido] tipos de busca/resumo e paginação
└── utils/
    ├── anuncioValidators.ts                  # [existente - RF03] reaproveita formatarPrecoBRL e parsePrecoReais
    └── buscaAnunciosUrl.ts                   # [novo] parse, validação, normalização e serialização da query string
```

**Structure Decision**: A estrutura preserva integralmente a organização criada no RF01 e expandida no RF03: novos componentes de UI puros em `src/components/ui/` com CSS Modules e stories, regras puras de URL em `src/utils/buscaAnunciosUrl.ts`, hook local em `src/hooks/useBuscaAnuncios.ts` espelhando o padrão de `useCategorias.ts`, extensão do serviço/tipos existentes de anúncio em vez de criação de arquivos paralelos, e páginas de listagem agrupadas em `src/pages/anuncios/` com remoção do placeholder provisório `VendasPlaceholderPage.tsx`. Nenhuma pasta ou arquivo de testes automatizados é criado nesta etapa.

---

## Complexity Tracking

Nenhuma violação da constituição ou desvio arquitetural foi introduzido; não há justificativas de complexidade pendentes.
