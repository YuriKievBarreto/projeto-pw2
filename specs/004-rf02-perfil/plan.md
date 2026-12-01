# Plano Técnico de Implementação: RF02 – Perfil (Itens 1 a 3)

**Branch**: `004-rf02-perfil` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

**Input**: Especificação clarificada do RF02 em [spec.md](spec.md), constituição do projeto em [.specify/memory/constitution.md](../../.specify/memory/constitution.md), contrato da API em [docs/open-api.json](../../docs/open-api.json), decisões do backend em [docs/backend.md](../../docs/backend.md), schema em [docs/api/V1__schema.sql](../../docs/api/V1__schema.sql) e escopo da Etapa 1 em [docs/etapa-1.md](../../docs/etapa-1.md).

---

## Summary

Este plano define o desenho técnico do **RF02 – Perfil (itens 1 a 3)** do Marketplace IFPB Cajazeiras, **reaproveitando integralmente a fundação construída no RF01, no RF03 e no RF04** (`apiClient`, `store`, `authSlice`, `ProtectedStudentRoute`, `StudentShell`, `cursosService`, `useCursos`, `anunciosService`, `anuncioValidators`, `buscaAnunciosUrl`, `AnuncioCard`, `Pagination`, `EmptyState` e demais componentes de UI) e substituindo as páginas provisórias de `/perfil`, `/perfil/editar` e `/usuarios/:id` pelas páginas reais dentro da proteção de estudante.

Em estrita conformidade com `docs/etapa-1.md` e com a Constituição:
- **O perfil exibido (próprio ou de outro estudante) e sua listagem de anúncios ficam fora do Redux**, em estado local da página encapsulado no hook `usePerfil` (`src/hooks/usePerfil.ts`).
- **Nenhum slice novo é criado**: apenas os dois thunks que alteram o usuário autenticado global (`atualizarPerfil` via `PUT /usuarios/eu` e `atualizarFotoPerfil` via `PUT /usuarios/eu/foto`) são acrescentados ao `authSlice.ts` existente, atualizando `state.usuario` diretamente com a resposta `UsuarioLogado` devolvida pela API **sem busca extra**.

Apenas **2 novos componentes de UI puros** (`Avatar` e `ProfilePhotoPicker`) são criados e documentados no Storybook (além da variação retrocompatível em `AnuncioCard` para exibir o badge de estado do anúncio exclusivamente no próprio `/perfil`, já que `PhotoManager` do RF03 é específico para galeria multi-foto com capa e remoção). Todos os **9 riscos técnicos** são tratados diretamente na arquitetura e as **6 pendências contratuais** ficam isoladas para verificação contra a API local (`http://localhost:8080`). Não são criadas tarefas (`tasks.md`) nem testes automatizados (Etapa 2).

---

## Technical Context

**Language/Version**: TypeScript `5.8.3` (`strict: true`, proibido `any` sem justificativa) + React `19.1.0`  
**Primary Dependencies**: `react`, `react-dom`, `react-router-dom` (`7.6.0`), `@reduxjs/toolkit` (`2.8.0`), `react-redux` (`9.2.0`), `vite` (`6.3.5`), `@storybook/react-vite` (`8.6.14`) — todas já instaladas no projeto  
**Storage**: Nenhum armazenamento persistente novo no navegador; URLs assinadas de fotos (validade de 1 hora) ficam apenas em memória; `ObjectURL` da pré-visualização em `/perfil/editar` é revogado explicitamente (`URL.revokeObjectURL`)  
**Testing**: Etapa 1 utiliza checagem de tipos (`npm run typecheck`), build de produção (`npm run build`), build do Storybook (`npm run build-storybook`) e roteiro de validação manual em [quickstart.md](quickstart.md); testes automatizados pertencem à Etapa 2 conforme a constituição  
**Target Platform**: Navegadores web modernos (SPA client-side)  
**Project Type**: Aplicação web somente frontend (React + TypeScript + CSS Modules)  
**Performance Goals**: Cancelamento imediato de requisições obsoletas ao navegar entre perfis (`AbortController` + `requestIdRef`); atualização global do usuário sem requisição extra após `PUT /usuarios/eu` e `PUT /usuarios/eu/foto`; troca de página dos anúncios do perfil preservando os cartões atuais com `aria-busy="true"`  
**Constraints**:
- Usar exclusivamente os endpoints do contrato relacionados ao RF02: `GET /usuarios/{id}`, `GET /usuarios/{id}/anuncios`, `PUT /usuarios/eu`, `PUT /usuarios/eu/foto`, além dos já usados `GET /usuarios/eu` e `GET /cursos`
- Não criar slice novo; perfil exibido e anúncios ficam fora do Redux (`usePerfil`); apenas `atualizarPerfil` e `atualizarFotoPerfil` vão como thunks no `authSlice.ts`
- Respeitar integralmente todas as decisões do `/speckit-clarify` (redirect `/usuarios/:ownId` → `/perfil` com `replace`; tela dedicada `"Estudante não encontrado"` em ID inválido ou `404`; paginação fixa de `10` sem seletor e sem alterar URL; badge de estado só em `/perfil`; não filtrar ativos no cliente em `/usuarios/:id`; avatar com iniciais no sem foto e `onError`; `"Não informado"` sem telefone; estados vazios diferenciados; e-mail somente leitura em `/perfil` e `/perfil/editar`; dados e foto independentes em `/perfil/editar`, foto com pré-visualização e botão próprio permanecendo na tela, salvar dados redirecionando para `/perfil`; link `"Perfil"` no cabeçalho mantendo saudação informativa, botão `"Editar perfil"` em `/perfil` e `"Cancelar"` como link fixo para `/perfil`)
- Interface, rótulos e mensagens 100% em português; CSS Modules próprios sem biblioteca de componentes pronta
- Não criar `tasks.md` nem testes automatizados neste plano

**Scale/Scope**: 3 rotas protegidas (`/perfil`, `/perfil/editar`, `/usuarios/:id`), 1 serviço (`usuariosService.ts`), extensão mínima de `authSlice.ts` e `src/types/auth.ts`, 1 utilitário puro (`perfilUtils.ts`), 1 hook local (`usePerfil.ts`), 2 novos componentes de UI puros documentados no Storybook (`Avatar`, `ProfilePhotoPicker`), extensão retrocompatível de `AnuncioCard`, e substituição dos 3 `<EmConstrucaoPage />` em `AppRouter.tsx`

---

## Constitution Check

*GATE: Verificação pré-design e pós-design em conformidade com [.specify/memory/constitution.md](../../.specify/memory/constitution.md).*

| Princípio / Regra | Verificação Pré-Design e Pós-Design | Status |
| --- | --- | --- |
| **I. Natureza Frontend-Only** | Escopo estritamente no frontend React (`src/`); nenhuma alteração no backend local em `http://localhost:8080` | PASS |
| **II. Stack Obrigatória e UI Própria** | React + TypeScript, React Router, Redux Toolkit (somente `authSlice` para usuário logado), CSS Modules próprios, Storybook para os novos componentes de UI puros | PASS |
| **III. Gestão de Estado e Chamadas à API** | Perfil visualizado e seus anúncios ficam em estado local (`usePerfil`) fora do Redux; apenas os dois thunks que alteram `auth.usuario` residem no `authSlice.ts` existente; cursos e formulário ficam em estado local (`useCursos`) | PASS |
| **IV. Backend como Contrato** | Consome exclusivamente `GET /usuarios/{id}`, `GET /usuarios/{id}/anuncios`, `PUT /usuarios/eu`, `PUT /usuarios/eu/foto`, `GET /usuarios/eu` e `GET /cursos` de `docs/open-api.json`; cursos dinâmicos; sem filtro artificial no cliente para terceiros; 6 pendências isoladas sem presunção | PASS |
| **V. Controle de Acesso e Rotas** | `/perfil`, `/perfil/editar` e `/usuarios/:id` protegidas por `ProtectedStudentRoute` + `StudentShell`; acesso sem sessão redireciona para `/login` preservando destino | PASS |
| **Escopo por Etapa** | Entrega exclusivamente itens 1 a 3 do RF02 (Etapa 1). Item 4 (remoção administrativa e motivo), RF05, RF06, RF07 e testes automatizados não são incluídos | PASS |
| **Qualidade** | `strict: true` sem `any`; mitigação explícita dos 9 riscos técnicos; estados distintos de carregamento, erro, não encontrado e vazio; componentes de UI puros; 100% em português | PASS |

---

## Reaproveitamento da Fundação RF01, RF03 e RF04

Os seguintes módulos existentes **não serão recriados**, sendo reutilizados diretamente (com ajustes estritamente pontuais onde indicado):

1. **`src/services/api/apiClient.ts`** *(inalterado)*: injeta `Authorization: Bearer <token>`, encaminha `signal?: AbortSignal`, normaliza respostas de erro (`normalizarErroApi`) e dispara `config.onSessaoExpirada()` em `401`.
2. **`src/routes/ProtectedStudentRoute.tsx`** *(inalterado)*: aguarda `statusRestauracao` sair de `'loading'` e protege todas as rotas estudantis preservando destino no `/login`.
3. **`src/components/layout/StudentShell.tsx`** *(inalterado)*: já contém `<NavLink to="/perfil">Perfil</NavLink>` (ativo também em `/perfil/editar`) e a saudação `Olá, {usuario.nome}` não clicável.
4. **`src/store/slices/authSlice.ts` e `src/types/auth.ts`** *(estendidos sem criar slice novo)*: recebem `atualizarPerfil` e `atualizarFotoPerfil`, além dos tipos `Perfil` e `AtualizarUsuarioRequest` e estados independentes de status/erro para dados e foto.
5. **`src/services/api/cursosService.ts` e `src/hooks/useCursos.ts`** *(reutilizados sem alteração)*: fornecem dinamicamente a lista de `Curso[]` em `/perfil/editar` com carregamento, erro e `recarregar`.
6. **`src/services/api/anunciosService.ts`** *(reutilizado sem alteração)*: `normalizarPaginaAnuncios` / `normalizarAnuncioResumo` normalizam também a resposta de `GET /usuarios/{id}/anuncios`.
7. **`src/utils/anuncioValidators.ts` e `src/utils/buscaAnunciosUrl.ts`** *(reutilizados sem alteração)*: `validarArquivoFoto`, `FOTO_ACCEPT_ATTR`, `ANUNCIO_LIMITES.fotoMaxBytes`, `formatarPrecoBRL`, `obterRotuloEstado`, `obterRotuloEstadoConservacao` e `formatarDataPublicacaoPTBR`.
8. **`src/components/ui/`**: reutilização integral de `Pagination` (já exibe apenas páginas sem seletor de tamanho), `EmptyState`, `AlertMessage`, `Button`, `LoadingSpinner`, `SelectField`, `StatusBadge` e `TextField`. `AnuncioCard` recebe apenas props opcionais retrocompatíveis (`estadoAnuncioRotulo` e `estadoAnuncioVariant`) para exibir o estado do anúncio exclusivamente em `/perfil`.
9. **Sobre o gerenciamento de fotos do RF03 (`PhotoManager`)**: `PhotoManager` atende exclusivamente galeria de 1 a 10 fotos com escolha de capa e remoção de itens; por isso, não é adequado para arquivo único de avatar sem remoção na Etapa 1. Cria-se `ProfilePhotoPicker` reaproveitando `validarArquivoFoto` e constantes do RF03.
10. **`src/routes/AppRouter.tsx`**: substituir os 3 `<EmConstrucaoPage />` de `/perfil`, `/perfil/editar` e `/usuarios/:id` por `<MeuPerfilPage />`, `<EditarPerfilPage />` e `<UsuarioPerfilPage />` dentro de `ProtectedStudentRoute` + `StudentShell`.

---

## Arquitetura do RF02 e Fluxos Principais

### 1. Estado Local do Perfil (`usePerfil.ts`) vs. Estado Global (`authSlice.ts`)

- **Leitura de perfil e anúncios (fora do Redux)**:
  - `src/hooks/usePerfil.ts` recebe `{ modo: 'proprio' | 'publico', usuarioId: number | null, pagina: number, habilitado?: boolean }`.
  - No modo `'proprio'` (`/perfil`): busca dados frescos via `GET /usuarios/eu` (`buscarMeuPerfil`) e `GET /usuarios/{id}/anuncios?pagina={p}&tamanho=10` (`listarAnunciosDoUsuario`), trazendo `email` somente leitura e `fotoUrl` assinada atualizada.
  - No modo `'publico'` (`/usuarios/:id`): busca `GET /usuarios/{id}` (`buscarPerfilPorId`) e `GET /usuarios/{id}/anuncios?pagina={p}&tamanho=10` (`listarAnunciosDoUsuario`), **sem filtrar anúncios no cliente** (a API deve garantir somente ativos para terceiros; caso não garanta na verificação local, fica registrado como pendência).
- **Atualização do usuário logado (Redux, sem busca extra)**:
  - `atualizarPerfil` (`PUT /usuarios/eu`) e `atualizarFotoPerfil` (`PUT /usuarios/eu/foto`) no `authSlice.ts` recebem diretamente `UsuarioLogado` na resposta `200` e atualizam `state.usuario` com merge defensivo (preservando `email`/`papel` caso algum campo venha omitido na API local). Assim, `StudentShell` reflete imediatamente a alteração sem disparo extra de `GET /usuarios/eu`.
  - Os status e erros de dados (`statusAtualizacaoPerfil`, `erroAtualizacaoPerfil`) e de foto (`statusAtualizacaoFoto`, `erroAtualizacaoFoto`) são mantidos separados no `AuthState` para total independência entre as duas seções de `/perfil/editar`.

### 2. Composição das Rotas e Navegação

- **`/perfil` (`MeuPerfilPage.tsx`)**:
  - Exibe cabeçalho do perfil com `Avatar`, nome, e-mail institucional (somente leitura), nome do curso, telefone (ou `"Não informado"`), e botão/link `"Editar perfil"` apontando para `/perfil/editar`.
  - Lista **todos** os anúncios do próprio estudante (`ativo`, `pausado`, `reservado`, `vendido`, `concluido`) paginados de 10 em 10 (sem seletor de tamanho e sem alterar a URL), usando `AnuncioCard` com badge de estado do anúncio envolvido em `<Link to={/anuncios/${item.id}}>`, `Pagination` e `EmptyState` convidando a publicar com atalho para `/anuncios/novo`.
- **`/usuarios/:id` (`UsuarioPerfilPage.tsx`)**:
  - Valida `:id` com `parseIdUsuarioParam` (`src/utils/perfilUtils.ts`). ID inválido define `naoEncontrado` imediato **sem chamar a API**.
  - Aguarda `statusRestauracao === 'succeeded' && usuario !== null` para checar se `id === usuario.id`; se for o próprio ID, renderiza `<Navigate to="/perfil" replace />` (substituindo o histórico) sem chamar `GET /usuarios/{id}`.
  - Para outro estudante, exibe `Avatar`, nome, curso e telefone (ou `"Não informado"`) — **sem e-mail** e **sem botão de edição** — e apenas os anúncios retornados pela API (sem badge de estado), com `EmptyState` `"Este estudante não possui anúncios ativos no momento"` sem atalho de criação.
  - Em `404` da API ou ID inválido, exibe estado dedicado `"Estudante não encontrado"` dentro da área logada com atalho para `/vendas`; erros de rede/servidor exibem `AlertMessage` com `"Tentar novamente"`.
- **`/perfil/editar` (`EditarPerfilPage.tsx`)**:
  - Duas seções visuais e de estado completamente independentes:
    1. **Foto de perfil** (`ProfilePhotoPicker`): mostra foto atual ou iniciais, pré-visualização local (`URL.createObjectURL`), validação imediata de `JPEG`/`PNG`/`WebP` até `5 MB`, botão próprio de envio (`atualizarFotoPerfil`), permanecendo na página com confirmação em português; falhas não apagam a pré-visualização nem o formulário de dados.
    2. **Dados pessoais**: e-mail institucional em somente leitura, `nome` (obrigatório até 100 chars), `curso` (carregado dinamicamente via `useCursos()`), `telefone` opcional (8 a 20 chars; limpar o campo envia `null` para removê-lo), botão de salvar (`atualizarPerfil`) e `<Link to="/perfil">Cancelar</Link>` fixo. Ao salvar dados com sucesso, redireciona para `/perfil`.

### 3. Tratamento dos 9 Riscos Técnicos

| # | Risco | Tratamento Arquitetural |
| --- | --- | --- |
| 1 | Respostas fora de ordem entre perfis | `AbortController` + `perfilRequestIdRef` / `anunciosRequestIdRef` em `usePerfil.ts`; descarte de respostas/erros obsoletos e limpeza imediata ao mudar `usuarioId` ou `modo`. |
| 2 | Redirect do próprio ID antes da sessão | Verificação condicionada a `statusRestauracao === 'succeeded' && usuario !== null` + `habilitado: !ehProprioPerfil` antes de `<Navigate to="/perfil" replace />`. |
| 3 | `/perfil` reutilizar cópia antiga após redirect/edição | `MeuPerfilPage` dispara sempre `GET /usuarios/eu` e `GET /usuarios/{id}/anuncios` frescos ao montar via `usePerfil` (`modo: 'proprio'`). |
| 4 | Vazamento de recurso de pré-visualização | `URL.createObjectURL` controlado com `URL.revokeObjectURL` na troca de arquivo, limpeza, sucesso (`fulfilled`) e cleanup de desmontagem. |
| 5 | Falha no envio da foto apagar formulário/preview | Estados de foto e formulário totalmente isolados; `rejected` mantém `arquivoSelecionado`, `previewUrl` e todos os inputs do formulário intactos. |
| 6 | Expiração de 1 hora das URLs de foto | `fotoUrl`/`capaUrl` nunca persistidas; `Avatar` com `key={fotoUrl}` cai para iniciais via `onError` e `AnuncioCard` cai para `"Foto indisponível"`. |
| 7 | Cálculo das iniciais (acentos, espaços, 1 palavra) | Função pura isolada `obterIniciaisNome(nome)` em `src/utils/perfilUtils.ts` usando `trim()`, `/\s+/`, `Array.from` Unicode e `toLocaleUpperCase('pt-BR')`. |
| 8 | Confundir carregamento, vazio, "não encontrado" e erro | `naoEncontrado` restrito a ID inválido (sem API) e `404`; erros de rede/servidor mostram `"Tentar novamente"`; `EmptyState` só quando sucesso com 0 itens. |
| 9 | Tratamento de `401` | `usuariosService.ts` usa `autenticado: true`; `apiClient` dispara `onSessaoExpirada()` → `/login`; `usePerfil` e `authSlice` ignoram `status === 401` na exibição de erro local. |

### 4. Isolamento das 6 Pendências Contratuais contra a API Local

Mapeadas detalhadamente em [contracts/rf02-api.md](contracts/rf02-api.md#3-contrato-da-camada-de-serviços-e-isolamento-das-pendências):
1. Corpo de `PUT /usuarios/eu` (`null` vs `""` em `telefone`) → `serializarAtualizacaoPerfil` (`usuariosService.ts`).
2. Multipart e limites de `PUT /usuarios/eu/foto` → `montarFormDataFotoPerfil` (`usuariosService.ts`) + `validarArquivoFoto` (`anuncioValidators.ts`).
3. Corpo devolvido pelos `PUT`s para atualizar `auth.usuario` sem busca extra → `normalizarUsuarioLogado` (`usuariosService.ts`) + `authSlice.ts`.
4. Paginação, campos e filtro de ativos em `GET /usuarios/{id}/anuncios` → `listarAnunciosDoUsuario` (`usuariosService.ts`) + `normalizarPaginaAnuncios` (`anunciosService.ts`), sem filtro no cliente.
5. Resposta para ID inexistente → `usePerfil.ts` (`erro.status === 404`).
6. Formato real das respostas de erro → `normalizarErroApi` (`apiClient.ts`).

---

## Storybook (Apenas Novos Componentes de UI Puros)

Documentar em `src/components/ui/` apenas os componentes de UI necessários ao RF02, livres de lógica de API, Redux ou Router:
- **`Avatar`** (`Avatar.tsx`, `Avatar.module.css`, `Avatar.stories.tsx`): estados com foto, sem foto (1 palavra, múltiplas palavras, espaços extras e acentos) e foto que falhou ao carregar (`onError` → iniciais), nos tamanhos disponíveis.
- **`ProfilePhotoPicker`** (`ProfilePhotoPicker.tsx`, `ProfilePhotoPicker.module.css`, `ProfilePhotoPicker.stories.tsx`): estados sem foto atual, com foto atual, com pré-visualização pronta para envio, enviando, confirmação de sucesso e erro mantendo pré-visualização.
- **`AnuncioCard.stories.tsx`** *(ajuste)*: acrescentar variação documentando `estadoAnuncioRotulo` + `estadoAnuncioVariant` usados exclusivamente em `/perfil`.

---

## Project Structure

### Documentation (this feature)

```text
specs/004-rf02-perfil/
├── plan.md                   # Este arquivo (/speckit-plan)
├── research.md               # Fase 0: reaproveitamento, gestão de estado, 9 riscos e 6 pendências
├── data-model.md             # Fase 1: DTOs, AuthState, usePerfil, edição/foto e iniciais
├── quickstart.md             # Fase 1: roteiro de validação contra API local e Storybook
├── contracts/
│   └── rf02-api.md           # Fase 1: contratos HTTP/serviços, authSlice e UI props
├── checklists/
│   └── requirements.md       # Checklist da especificação (16/16 aprovado)
└── spec.md                   # Especificação clarificada do RF02
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── layout/
│   │   └── StudentShell.tsx                    # [existente] já possui <NavLink to="/perfil">Perfil</NavLink>
│   └── ui/
│       ├── AlertMessage/                       # [existente] reaproveitado
│       ├── AnuncioCard/                        # [estendido] props opcionais de estado do anúncio + story
│       ├── Avatar/                             # [novo - Storybook] foto, iniciais e fallback em onError
│       │   ├── Avatar.tsx
│       │   ├── Avatar.module.css
│       │   └── Avatar.stories.tsx
│       ├── Button/                             # [existente] reaproveitado
│       ├── EmptyState/                         # [existente] reaproveitado
│       ├── LoadingSpinner/                     # [existente] reaproveitado
│       ├── Pagination/                         # [existente] reaproveitado (sem seletor de tamanho)
│       ├── ProfilePhotoPicker/                 # [novo - Storybook] seleção, preview e envio independente de foto
│       │   ├── ProfilePhotoPicker.tsx
│       │   ├── ProfilePhotoPicker.module.css
│       │   └── ProfilePhotoPicker.stories.tsx
│       ├── SelectField/                        # [existente] reaproveitado para curso em /perfil/editar
│       ├── StatusBadge/                        # [existente] reaproveitado
│       └── TextField/                          # [existente] reaproveitado (inclui e-mail somente leitura)
├── hooks/
│   ├── useCursos.ts                            # [existente - RF01] reaproveitado em /perfil/editar
│   └── usePerfil.ts                            # [novo] busca local de perfil + anúncios (fora do Redux)
├── pages/
│   └── perfil/                                 # [novo] páginas reais de RF02
│       ├── MeuPerfilPage.tsx                   # /perfil (próprio perfil + todos os estados + e-mail)
│       ├── UsuarioPerfilPage.tsx               # /usuarios/:id (redirect próprio ID, 404 dedicado, só ativos)
│       ├── EditarPerfilPage.tsx                # /perfil/editar (seções independentes de foto e dados)
│       ├── PerfilVisualizacao.tsx              # bloco compartilhado de exibição do perfil e listagem
│       ├── PerfilNaoEncontrado.tsx             # tela dedicada "Estudante não encontrado" + atalho /vendas
│       └── PerfilPages.module.css              # estilos compartilhados das telas de perfil
├── routes/
│   ├── ProtectedStudentRoute.tsx               # [existente] guarda de estudante e restauração de sessão
│   └── AppRouter.tsx                           # [ajustado] /perfil, /perfil/editar e /usuarios/:id reais
├── services/
│   └── api/
│       ├── apiClient.ts                        # [existente] Bearer, AbortSignal, erros e 401
│       ├── anunciosService.ts                  # [existente] reutiliza normalizarPaginaAnuncios
│       ├── cursosService.ts                    # [existente] GET /cursos
│       └── usuariosService.ts                  # [novo] endpoints de usuário e isolamento de pendências
├── store/
│   └── slices/
│       └── authSlice.ts                        # [estendido] thunks atualizarPerfil e atualizarFotoPerfil
├── types/
│   ├── anuncio.ts                              # [existente] reaproveita PaginaAnuncioResumo e AnuncioResumo
│   └── auth.ts                                 # [estendido] Perfil, AtualizarUsuarioRequest e estados no AuthState
└── utils/
    ├── anuncioValidators.ts                    # [existente] validarArquivoFoto, formatarPrecoBRL, obterRotuloEstado
    ├── buscaAnunciosUrl.ts                     # [existente] obterRotuloEstadoConservacao, formatarDataPublicacaoPTBR
    └── perfilUtils.ts                          # [novo] obterIniciaisNome, parseIdUsuarioParam e validação de edição
```

**Structure Decision**: Mantém a organização enxuta de `RF01`, `RF03` e `RF04`: 2 novos componentes puros em `src/components/ui/`, 1 hook local em `src/hooks/usePerfil.ts`, 1 serviço de usuários em `src/services/api/usuariosService.ts`, 1 utilitário puro em `src/utils/perfilUtils.ts`, páginas do domínio agrupadas em `src/pages/perfil/` e extensão estrita de `authSlice.ts` + `src/types/auth.ts` (sem criar slice novo e sem criar pasta de testes nesta etapa).

---

## Complexity Tracking

Nenhuma violação da constituição ou desvio arquitetural foi introduzido; não há justificativas de complexidade pendentes.
