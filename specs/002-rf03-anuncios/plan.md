# Plano Técnico de Implementação: RF03 – Anúncios

**Branch**: `002-rf03-anuncios` | **Date**: 2026-11-29 | **Spec**: [spec.md](spec.md)

**Input**: Especificação clarificada do RF03 em [spec.md](spec.md), constituição do projeto em [.specify/memory/constitution.md](../../.specify/memory/constitution.md), contrato da API em [docs/open-api.json](../../docs/open-api.json), decisões do backend em [docs/backend.md](../../docs/backend.md), schema em [docs/api/V1__schema.sql](../../docs/api/V1__schema.sql), escopo da Etapa 1 em [docs/etapa-1.md](../../docs/etapa-1.md) e mapa de rotas em [docs/requisitos.md](../../docs/requisitos.md).

---

## Summary

Este plano define o desenho técnico do **RF03 – Anúncios** do Marketplace IFPB Cajazeiras, **reaproveitando integralmente a fundação construída no RF01** (`apiClient`, `store`, `authSlice`, `ProtectedStudentRoute`, `StudentShell` e os 5 componentes de UI existentes) e substituindo as páginas provisórias (`EmConstrucaoPage`) das rotas `/anuncios/novo`, `/anuncios/:id` e `/anuncios/:id/editar` pelas telas reais dentro da proteção de estudante.

A arquitetura segue rigorosamente `docs/etapa-1.md`: um slice `anuncios` no Redux (`@reduxjs/toolkit`) gerencia apenas o anúncio em detalhe (`anuncioAtual`) e os status/erros das requisições com os 4 thunks (`buscarAnuncio`, `criarAnuncio`, `editarAnuncio` e `alterarEstadoAnuncio`). As listas dinâmicas de categorias (`GET /categorias`) e estados de conservação (`GET /estados-conservacao`) ficam em hooks locais fora do Redux (`useCategorias` e `useEstadosConservacao`, no padrão de `useCursos`). Os campos em edição e a pré-visualização das fotos (`ObjectURL`s locais, com revogação explícita e não-persistência das URLs assinadas de 1 hora) permanecem em estado local da página.

Apenas **4 novos componentes de UI puros** (`TextAreaField`, `StatusBadge`, `PhotoManager` e `PhotoGallery`) são adicionados em `src/components/ui/` e documentados no Storybook, sem lógica de API ou Redux. As **5 pendências contratuais** a verificar contra a API local na implementação ficam isoladas na camada de serviços (`anunciosService.ts`, `anuncioValidators.ts`) e no cliente de API (`apiClient.ts`).

---

## Technical Context

**Language/Version**: TypeScript `5.8.3` (`strict: true`, proibido `any` sem justificativa) + React `19.1.0`
**Primary Dependencies**: `react`, `react-dom`, `react-router-dom` (`7.6.0`), `@reduxjs/toolkit` (`2.8.0`), `react-redux` (`9.2.0`), `vite` (`6.3.5`), `@storybook/react-vite` (`8.6.14`) — todas já instaladas na fundação RF01
**Storage**: Nenhum armazenamento persistente novo no navegador; URLs assinadas de fotos (validade de 1 hora) ficam apenas em memória; token JWT continua encapsulado em `tokenStorage.ts` (RF01)
**Testing**: Na Etapa 1, validação por checagem de tipos (`npm run typecheck`), build de produção (`npm run build`), Storybook local (`npm run storybook`) e roteiro de verificação manual em [quickstart.md](quickstart.md); testes unitários e E2E pertencem à Etapa 2 conforme a constituição
**Target Platform**: Navegadores web modernos (SPA client-side)
**Project Type**: Aplicação web somente frontend (React + TypeScript + CSS Modules)
**Performance Goals**: Pré-visualização imediata de fotos locais via `URL.createObjectURL` com revogação ao remover/desmontar; feedback instantâneo nas validações locais; bloqueio de envios duplicados durante `statusSalvamento === 'loading'` e `statusAlteracaoEstado === 'loading'`
**Constraints**:
- Usar exclusivamente os 6 endpoints do contrato para RF03: `POST /anuncios`, `GET /anuncios/{id}`, `PUT /anuncios/{id}`, `PATCH /anuncios/{id}/estado`, `GET /categorias` e `GET /estados-conservacao`
- Reaproveitar `apiClient`, `store`, `authSlice`, guardas de rota, `StudentShell` e os 5 componentes de UI do RF01 sem recriá-los
- Respeitar todas as 5 decisões do `/speckit-clarify` (transições livres na modalidade, modalidade somente leitura na edição, sem reordenação manual de fotos, botões desabilitados ocultos para o dono e visíveis para outros estudantes, anúncio não ativo com aviso para não-dono, acesso negado para não-dono em `/anuncios/:id/editar` e tela dedicada `"Anúncio não encontrado"` diferenciada de falhas de rede/`5xx`)
- Interface e mensagens 100% em português; UI própria sem bibliotecas de componentes prontas
- Não criar tarefas (`tasks.md`) nem testes automatizados (Etapa 2) neste plano

**Scale/Scope**: 3 rotas protegidas (`/anuncios/novo`, `/anuncios/:id`, `/anuncios/:id/editar`), 1 slice Redux (`anuncios`), 3 serviços de API, 2 hooks locais, 1 módulo de validadores/formatadores, 4 novos componentes de UI puros documentados no Storybook

---

## Constitution Check

*GATE: Verificação pré-design e pós-design em conformidade com [.specify/memory/constitution.md](../../.specify/memory/constitution.md).*

| Princípio / Regra | Verificação Pré-Design e Pós-Design | Status |
| --- | --- | --- |
| **I. Natureza Frontend-Only** | Código restrito ao frontend React em `src/`; backend do professor em `http://localhost:8080` não sofre modificações | PASS |
| **II. Stack Obrigatória e UI Própria** | React + TypeScript, React Router, Redux Toolkit com thunks, CSS Modules próprios sem biblioteca pronta, Storybook local para os 4 novos componentes de UI | PASS |
| **III. Gestão de Estado e Chamadas à API** | Apenas `anuncioAtual` e status/erros no Redux (`anunciosSlice`) com os 4 thunks exigidos; categorias e estados de conservação em hooks locais (`useCategorias`, `useEstadosConservacao`); formulário e pré-visualização de fotos em estado local da página | PASS |
| **IV. Backend como Contrato** | Consome estritamente os 6 endpoints do RF03 em `docs/open-api.json`; categorias e estados de conservação vêm da API (nunca fixos); 5 pendências documentadas sem presunção e isoladas nos serviços/cliente | PASS |
| **V. Controle de Acesso e Rotas** | Rotas `/anuncios/novo`, `/anuncios/:id` e `/anuncios/:id/editar` permanecem sob `ProtectedStudentRoute` + `StudentShell`; acesso à edição e alteração de estado restrito ao dono na UI e protegido no backend (`403`) | PASS |
| **Escopo por Etapa** | Entrega exclusivamente RF03 (Etapa 1). RF02, RF04, RF05 (botão "Tenho interesse" desabilitado), RF06, RF07 (botão "Negociar" desabilitado) e testes automatizados não são implementados | PASS |
| **Qualidade** | `strict: true` sem `any`; tratamento explícito de carregamento, erro (`404` vs rede/`5xx`), lista vazia e foto expirada; componentes de UI puros sem lógica de API; textos em português | PASS |

---

## Reaproveitamento da Fundação RF01

Os seguintes módulos já existem no repositório e **serão reutilizados diretamente sem recriação**:

1. **`src/services/api/apiClient.ts`**:
   - Já suporta `FormData` sem sobrescrever `Content-Type`, injeta `Authorization: Bearer <token>`, trata `401` em uso ativo via `onSessaoExpirada` e normaliza erros via `normalizarErroApi`.
   - **Ajuste pontual**: incluir apenas o fallback para status `413` (`'Uma ou mais fotos ultrapassam o limite máximo de 5 MB.'`) em `mensagemPadraoPorStatus`.
2. **`src/store/index.ts` e `src/store/hooks.ts`**:
   - Reaproveitam `configureStore`, `useAppDispatch`, `useAppSelector` e `authReducer`.
   - **Ajuste pontual**: registrar `anuncios: anunciosReducer` no objeto `reducer` de `store/index.ts`. `authSlice.ts` não sofre alterações.
3. **`src/routes/AppRouter.tsx` e `src/routes/ProtectedStudentRoute.tsx`**:
   - Mantêm a proteção de estudante e a casca `StudentShell` intactas.
   - **Ajuste pontual**: substituir apenas os elementos `<EmConstrucaoPage />` das rotas `/anuncios/novo`, `/anuncios/:id` e `/anuncios/:id/editar` por `<NovoAnuncioPage />`, `<AnuncioDetalhePage />` e `<EditarAnuncioPage />`.
4. **`src/components/layout/StudentShell.tsx`**:
   - Já exibe o link de navegação para `/anuncios/novo` ("Novo anúncio") e as ações de sessão. Nenhuma alteração necessária.
5. **Componentes de UI existentes (`src/components/ui/`)**:
   - `Button`, `TextField`, `SelectField`, `AlertMessage` e `LoadingSpinner` são reutilizados diretamente nos formulários, estados de erro/carregamento/vazio e detalhe do anúncio.

---

## Arquitetura do RF03 e Fluxos Principais

### 1. Estado Global (`src/store/slices/anunciosSlice.ts`)
- **Estado**: `anuncioAtual`, `statusBusca`, `erroBusca`, `naoEncontrado`, `statusSalvamento`, `erroSalvamento`, `statusAlteracaoEstado`, `erroAlteracaoEstado` (detalhado em [data-model.md](data-model.md#2-estado-global-no-redux-anunciosslice)).
- **Thunks**:
  - `buscarAnuncio(id)`: valida que `id` é inteiro positivo (caso contrário rejeita localmente como `status: 404` para evitar chamada inútil e mostrar `"Anúncio não encontrado"`), chama `GET /anuncios/{id}` e preenche `anuncioAtual`. Se `status === 404`, define `naoEncontrado = true`; em falha de rede (`status === 0`) ou servidor (`5xx`), mantém `naoEncontrado = false` e grava `erroBusca` para permitir `"Tentar novamente"`.
  - `criarAnuncio(payload)`: chama `POST /anuncios` (`multipart/form-data`), atualiza `anuncioAtual` com a resposta `201` e retorna o anúncio criado para que a página navegue para `/anuncios/${anuncio.id}`.
  - `editarAnuncio({ id, payload })`: chama `PUT /anuncios/{id}` (`multipart/form-data`) e atualiza `anuncioAtual` para que a página retorne a `/anuncios/${id}` com dados frescos e novas URLs assinadas.
  - `alterarEstadoAnuncio({ id, estado })`: chama `PATCH /anuncios/{id}/estado` (`application/json`) e substitui `anuncioAtual` no sucesso; em falha, mantém o anúncio e o estado anterior visíveis com mensagem de erro em `erroAlteracaoEstado`.
- **Higiene de sessão**: `extraReducers` escuta `sair.fulfilled` e `sessaoExpiradaEmUsoAtivo` (importados de `authSlice.ts`) para limpar `anuncioAtual` e erros residuais quando o usuário sai ou a sessão expira.

### 2. Hooks Locais de Listas Auxiliares (`src/hooks/`)
- `useCategorias.ts` (`GET /categorias`) e `useEstadosConservacao.ts` (`GET /estados-conservacao`):
  - Espelham `src/hooks/useCursos.ts` com `AbortController`, `carregando`, `erro` e `recarregar`.
  - Ficam fora do Redux; carregam apenas nas páginas de criação e edição e tratam explicitamente carregamento, erro com botão `"Tentar novamente"` e lista vazia.

### 3. Fluxos das 3 Páginas (`src/pages/anuncios/`)
1. **Criação (`/anuncios/novo` → `NovoAnuncioPage.tsx` + `AnuncioForm.tsx`)**:
   - Carrega categorias e estados de conservação via hooks locais.
   - Mantém valores do formulário, erros por campo e lista de `FotoGerenciavel` em estado local.
   - Modalidade editável (`venda` ou `doação`): em `doação`, oculta o campo `preco` e limpa/descarta qualquer preço digitado no envio; em `venda`, exige preço numérico `> 0`.
   - `PhotoManager` exibe pré-visualização (`URL.createObjectURL`), remoção individual, limite de 1 a 10 fotos (JPEG, PNG, WebP até 5 MB) e escolha da capa (primeira foto por padrão; fallback automático para a primeira restante ao remover a capa).
   - Ao publicar com sucesso, redireciona para `/anuncios/:id`.
2. **Detalhe (`/anuncios/:id` → `AnuncioDetalhePage.tsx`)**:
   - Ao montar ou mudar `:id`, despacha `buscarAnuncio(id)`.
   - Estados de exibição exclusivos e claros:
     - `statusBusca === 'loading'`: `<LoadingSpinner label="Carregando anúncio..." />`.
     - `naoEncontrado === true`: componente `AnuncioEstadoFeedback` com título `"Anúncio não encontrado"` e links para `/vendas` e `/doacoes` (sem confundir com erro de rede).
     - `erroBusca && !naoEncontrado`: `<AlertMessage variant="error" onRetry={...}>` permitindo tentar novamente.
     - `anuncioAtual` carregado:
       - `PhotoGallery` com todas as fotos na ordem de exibição (iniciando na capa), tratamento de falha de imagem expirada e ação opcional para recarregar o anúncio (`buscarAnuncio`).
       - `StatusBadge` para estado e modalidade, preço formatado em `R$` apenas quando `modalidade === 'venda'` (oculto em doação), descrição, estado de conservação (rótulo oficial obtido ou formatado sem inventar valores fora do contrato), categoria, local de entrega, data de publicação formatada e bloco do anunciante com `<Link to="/usuarios/:id">` apontando para a rota existente do perfil.
       - Se `ehAnuncianteDono === true` (`anuncioAtual.anunciante.id === auth.usuario.id`): oculta `"Tenho interesse"` e `"Negociar"`; exibe link/botão **Editar anúncio** (`/anuncios/:id/editar`) e controle para **alterar estado** entre os 4 estados da modalidade (`venda`: `ativo`, `pausado`, `reservado`, `vendido`; `doacao`: `ativo`, `pausado`, `reservado`, `concluido`), com alternância livre inclusive após `vendido`/`concluido` e `AlertMessage` para erros de alteração mantendo o estado anterior.
       - Se `ehAnuncianteDono === false`: oculta controles de edição/estado; exibe aviso de indisponibilidade (`AlertMessage variant="warning"`) quando `anuncioAtual.estado !== 'ativo'`; exibe botões **"Tenho interesse"** e **"Negociar"** desabilitados acompanhados de legenda informando disponibilidade em etapas futuras.
3. **Edição (`/anuncios/:id/editar` → `EditarAnuncioPage.tsx` + `AnuncioForm.tsx`)**:
   - Carrega o anúncio via `buscarAnuncio(id)` e as listas via `useCategorias` / `useEstadosConservacao`.
   - Diferencia estados antes de exibir o formulário:
     - Carregando → `LoadingSpinner`.
     - `naoEncontrado === true` → `AnuncioEstadoFeedback` (`"Anúncio não encontrado"` com retorno às listagens).
     - `erroBusca` (rede/`5xx`) → `AlertMessage` com `"Tentar novamente"`.
     - `anuncioAtual` carregado e `ehAnuncianteDono === false` → `AnuncioEstadoFeedback` (`"Acesso negado"` explicando que apenas o anunciante pode editar o anúncio, com link para `/anuncios/:id`, sem exibir o formulário).
   - Quando dono: pré-preenche `AnuncioForm` com dados e fotos existentes; exibe **Modalidade** como somente leitura; permite editar demais campos, remover fotos existentes, adicionar novas fotos ao final (total 1 a 10) e escolher capa entre mantidas ou novas, **sem** reordenação manual; ao salvar, navega para `/anuncios/:id`. Se o servidor ainda retornar `403` no `PUT`, exibe acesso negado; se retornar `400`/`413`/rede, preserva o formulário com as mensagens de erro em português.

### 4. Gestão de Fotos e Expiração (1 Hora)
- **URLs assinadas**: nunca são persistidas em armazenamento local (`localStorage`/`sessionStorage`) nem na URL da rota. Permanecem apenas em memória durante a exibição atual e são renovadas a cada consulta/edição/alteração de estado.
- **Falha de imagem (`onError`)**: `PhotoGallery` e `PhotoManager` tratam `onError` na tag de imagem exibindo um quadro substituto legível em português (`"Imagem indisponível ou link expirado."`) e, no detalhe, acionando o recarregamento do anúncio para renovar as URLs assinadas.
- **Pré-visualização local**: cada `File` adicionado no formulário recebe uma `ObjectURL` revogada via `URL.revokeObjectURL` na remoção da foto ou desmontagem do `AnuncioForm`.

### 5. Storybook (Apenas Novos Componentes de UI Puros)
Documentar em `src/components/ui/` apenas os **4 novos componentes** necessários ao RF03:
- `TextAreaField` (`TextAreaField.tsx`, `TextAreaField.module.css`, `TextAreaField.stories.tsx`)
- `StatusBadge` (`StatusBadge.tsx`, `StatusBadge.module.css`, `StatusBadge.stories.tsx`)
- `PhotoManager` (`PhotoManager.tsx`, `PhotoManager.module.css`, `PhotoManager.stories.tsx`)
- `PhotoGallery` (`PhotoGallery.tsx`, `PhotoGallery.module.css`, `PhotoGallery.stories.tsx`)

---

## Project Structure

### Documentation (this feature)

```text
specs/002-rf03-anuncios/
├── plan.md                   # Este arquivo (/speckit-plan)
├── research.md               # Fase 0: decisões técnicas, fluxo de fotos e isolamento das 5 pendências
├── data-model.md             # Fase 1: DTOs, estado Redux/local, matriz de estados e validações
├── quickstart.md             # Fase 1: roteiro de verificação contra API local e Storybook
├── contracts/
│   └── rf03-api.md           # Fase 1: contrato dos 6 endpoints do RF03 + isolamento + UI props
├── checklists/
│   └── requirements.md       # Checklist da especificação (16/16 aprovado)
└── spec.md                   # Especificação clarificada do RF03
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── layout/
│   │   ├── StudentShell.tsx                  # [existente] reaproveitado sem recriação
│   │   └── StudentShell.module.css           # [existente]
│   └── ui/
│       ├── AlertMessage/                     # [existente] reaproveitado
│       ├── Button/                           # [existente] reaproveitado
│       ├── LoadingSpinner/                   # [existente] reaproveitado
│       ├── SelectField/                      # [existente] reaproveitado
│       ├── TextField/                        # [existente] reaproveitado
│       ├── PhotoGallery/                     # [novo] galeria pura para /anuncios/:id
│       │   ├── PhotoGallery.tsx
│       │   ├── PhotoGallery.module.css
│       │   └── PhotoGallery.stories.tsx
│       ├── PhotoManager/                     # [novo] pré-visualização, remoção e capa (sem reordenação)
│       │   ├── PhotoManager.tsx
│       │   ├── PhotoManager.module.css
│       │   └── PhotoManager.stories.tsx
│       ├── StatusBadge/                      # [novo] selo de estado/modalidade
│       │   ├── StatusBadge.tsx
│       │   ├── StatusBadge.module.css
│       │   └── StatusBadge.stories.tsx
│       └── TextAreaField/                    # [novo] campo multilinha acessível para descrição
│           ├── TextAreaField.tsx
│           ├── TextAreaField.module.css
│           └── TextAreaField.stories.tsx
├── hooks/
│   ├── useCursos.ts                          # [existente] referência de padrão local
│   ├── useCategorias.ts                      # [novo] busca GET /categorias fora do Redux
│   └── useEstadosConservacao.ts              # [novo] busca GET /estados-conservacao fora do Redux
├── pages/
│   └── anuncios/                             # [novo] páginas reais substituindo EmConstrucaoPage
│       ├── AnuncioDetalhePage.tsx
│       ├── AnuncioDetalhePage.module.css
│       ├── AnuncioEstadoFeedback.tsx         # telas dedicadas "Anúncio não encontrado" e "Acesso negado"
│       ├── AnuncioEstadoFeedback.module.css
│       ├── AnuncioForm.tsx                   # estado local do formulário + ObjectURLs (criação/edição)
│       ├── AnuncioForm.module.css
│       ├── EditarAnuncioPage.tsx
│       └── NovoAnuncioPage.tsx
├── routes/
│   ├── AppRouter.tsx                         # [atualizado] troca apenas os 3 placeholders de /anuncios/*
│   ├── ProtectedAdminRoute.tsx               # [existente]
│   ├── ProtectedStudentRoute.tsx             # [existente] reaproveitado
│   └── PublicOnlyRoute.tsx                   # [existente]
├── services/
│   ├── api/
│   │   ├── apiClient.ts                      # [atualizado] adiciona fallback HTTP 413 em normalizarErroApi
│   │   ├── anunciosService.ts                # [novo] 4 endpoints de anúncios + isolamento multipart/normalização
│   │   ├── authService.ts                    # [existente]
│   │   ├── categoriasService.ts              # [novo] GET /categorias
│   │   ├── cursosService.ts                  # [existente]
│   │   └── estadosConservacaoService.ts      # [novo] GET /estados-conservacao
│   └── storage/
│       └── tokenStorage.ts                   # [existente] reaproveitado
├── store/
│   ├── hooks.ts                              # [existente] reaproveitado
│   ├── index.ts                              # [atualizado] registra anunciosReducer
│   └── slices/
│       ├── anunciosSlice.ts                  # [novo] detalhe + status/erros + 4 thunks
│       └── authSlice.ts                      # [existente] reaproveitado sem alteração
├── types/
│   ├── anuncio.ts                            # [novo] tipos e DTOs do RF03
│   ├── api.ts                                # [existente] reaproveitado
│   ├── auth.ts                               # [existente] reaproveitado
│   └── curso.ts                              # [existente] reaproveitado
└── utils/
    ├── anuncioValidators.ts                  # [novo] validações, limites, formatação BRL e ehAnuncianteDono
    └── validators.ts                         # [existente]
```

**Structure Decision**: A estrutura mantém a mesma organização enxuta estabelecida pelo RF01 na raiz `src/` + `.storybook/`, separando componentes de UI puros (`src/components/ui/`), serviços (`src/services/api/`), hooks locais (`src/hooks/`), estado global (`src/store/slices/`), validadores (`src/utils/`) e páginas de domínio (`src/pages/anuncios/`). Nenhuma peça da fundação RF01 é duplicada ou removida.

---

## Pending Verifications & Isolation

As 5 pendências contratuais identificadas não devem ser presumidas e serão verificadas contra a API local durante a implementação, permanecendo isoladas conforme abaixo (detalhes completos em [research.md](research.md#6-pendências-contratuais-a-verificar-na-api-local-e-estratégia-de-isolamento) e [contracts/rf03-api.md](contracts/rf03-api.md#2-isolamento-das-pendências-contratuais-na-camada-de-serviços-e-apiclient)):

| Pendência | O que verificar contra a API local | Onde fica isolada |
| --- | --- | --- |
| **(1) Formato exato do corpo multipart do `POST` e `PUT`** | Formato de chaves repetidas (`fotos`, `fotosMantidas`), separador decimal de `preco` e omissão de campos vazios/opcionais | `montarFormDataCriacao` e `montarFormDataEdicao` em `src/services/api/anunciosService.ts` |
| **(2) Remoção de fotos existentes e definição da capa na edição** | Comportamento ao remover todas as fotos antigas, ao não enviar novas fotos, e precedência/omissão de `capaId` vs `capaIndice` | `montarFormDataEdicao` e `editarAnuncio` em `src/services/api/anunciosService.ts` |
| **(3) Identificador do anunciante no detalhe do anúncio** | Presença de `anunciante.id` em `GET /anuncios/{id}` (e retorno de `POST`/`PUT`/`PATCH`) para comparar com `auth.usuario.id` | `normalizarAnuncioDetalhe` em `src/services/api/anunciosService.ts` e `ehAnuncianteDono` em `src/utils/anuncioValidators.ts` |
| **(4) Formato real das respostas de erro (`400`, `403`, `404`, `413`, `5xx`)** | Estrutura JSON ou texto plano devolvida pelos endpoints de anúncios em cada status de erro | `normalizarErroApi` e `mensagemPadraoPorStatus` em `src/services/api/apiClient.ts` |
| **(5) Limites de tamanho/formato de fotos e campos de texto** | Validações exatas do backend para JPEG/PNG/WebP, 5 MB por foto, total do upload e limites mínimos/máximos de título, descrição e local | Constantes e validadores em `src/utils/anuncioValidators.ts` + mapeamento de `ApiError.campos` |

---

## Complexity Tracking

Nenhuma violação à constituição identificada.
