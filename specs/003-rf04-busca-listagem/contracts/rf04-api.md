# Contratos de Interface: RF04 – Busca e Listagem

**Feature**: `003-rf04-busca-listagem` | **Fontes**: `docs/open-api.json`, `docs/backend.md`, `docs/api/V1__schema.sql`, `docs/etapa-1.md`, `specs/003-rf04-busca-listagem/spec.md`

---

## 1. Contrato HTTP Consumido (Apenas os 2 Endpoints do RF04)

Base URL: `VITE_API_URL` (padrão local: `http://localhost:8080`), gerenciada exclusivamente por `src/services/api/apiClient.ts`.

### 1.1 `GET /anuncios` (Autenticado)

- **Propósito**: Buscar anúncios ativos de venda ou de doação com filtro por categoria, faixa de preço (somente venda), ordenação e paginação (`FR-002` a `FR-008`).
- **Autenticação**: Obrigatória (`Authorization: Bearer <token>`, via `autenticado: true` no `apiClient`).
- **Query parameters previstos em `docs/open-api.json`** *(sujeitos à verificação da Pendência 1 na API local)*:
  - `modalidade` *(obrigatório)*: `'venda' | 'doacao'`
  - `categoria` *(opcional)*: `string` (slug da categoria, ex.: `'eletronicos'`)
  - `precoMin` *(opcional, só vendas)*: `number` (em reais no OpenAPI; verificar Pendência 2)
  - `precoMax` *(opcional, só vendas)*: `number` (em reais no OpenAPI; verificar Pendência 2)
  - `ordem` *(opcional)*: `'data'` (padrão) ou `'preco'` (não enviado em doações)
  - `direcao` *(opcional)*: `'asc' | 'desc'` (padrão `'desc'` para `data` e `'asc'` para `preco`)
  - `pagina` *(opcional)*: `integer` `>= 1` (padrão `1`)
  - `tamanho` *(opcional)*: `5 | 10 | 25 | 50` (padrão `10`)
- **Respostas**:
  - `200 OK`: `PaginaAnuncioResumo` no formato `{ itens, pagina, tamanho, total, totalPaginas }` conforme `docs/backend.md` e `docs/open-api.json`.
  - `400 Bad Request`: parâmetros inválidos, caso o backend rejeite em vez de corrigir (**Pendência 4 e 5**).
  - `401 Unauthorized`: token ausente, inválido ou expirado → tratado centralmente por `apiClient` (`config.onSessaoExpirada()`), **não** exibido como erro de listagem (Risco 5).
  - Erro de rede (`status: 0`) ou `5xx`: normalizado para `ApiError` com exibição de mensagem em português e botão `"Tentar novamente"`.
- **Chamada no frontend**: `anunciosService.buscarAnuncios(params, signal)` → hook local `useBuscaAnuncios(...)` (sem Redux).

### 1.2 `GET /categorias` (Público — Reaproveitado)

- **Propósito**: Carregar dinamicamente a lista oficial de categorias para popular o seletor de filtro (`FR-006`).
- **Autenticação**: Nenhuma (`security: []`).
- **Resposta `200 OK`**: `Categoria[]` (`Array<{ id: number; nome: string; slug: string }>`).
- **Chamada no frontend**: `src/services/api/categoriasService.ts` (`listarCategorias`) → `src/hooks/useCategorias.ts` (reutilizado sem alteração).
- **Independência**: falha em `GET /categorias` não bloqueia `GET /anuncios` nem impede ordenação/paginação (`FR-015`).

### 1.3 Endpoints Fora do Escopo do RF04

- `POST /anuncios`, `GET /anuncios/{id}`, `PUT /anuncios/{id}`, `PATCH /anuncios/{id}/estado`, `GET /estados-conservacao` (RF03; o RF04 apenas navega para `/anuncios/:id` e `/anuncios/novo`).
- `GET /usuarios/{id}`, `GET /usuarios/{id}/anuncios`, `PUT /usuarios/eu`, `PUT /usuarios/eu/foto` (RF02).
- `POST /auth/login`, `POST /auth/cadastro`, `GET /usuarios/eu`, `GET /cursos` (RF01).

---

## 2. Contrato de URL / Query String da Aplicação

| Rota | Proteção | Modalidade enviada | Parâmetros aceitos na URL |
| --- | --- | --- | --- |
| `/` | `ProtectedStudentRoute` + `StudentShell` | Redireciona para `/vendas` (`replace`) | — |
| `/vendas` | `ProtectedStudentRoute` + `StudentShell` | `'venda'` | `categoria`, `precoMin`, `precoMax`, `ordem` (`data`\|`preco`), `direcao` (`asc`\|`desc`), `pagina`, `tamanho` (`5`\|`10`\|`25`\|`50`) |
| `/doacoes` | `ProtectedStudentRoute` + `StudentShell` | `'doacao'` | `categoria`, `ordem` (`data`), `direcao` (`asc`\|`desc`), `pagina`, `tamanho` (`5`\|`10`\|`25`\|`50`). Qualquer `precoMin`, `precoMax` ou `ordem=preco` é removido com `{ replace: true }` |

### Exemplos Oficiais (`docs/etapa-1.md`)

| Cenário | URL esperada |
| --- | --- |
| Vendas padrão | `/vendas` (consulta com `ordem=data`, `direcao=desc`, `pagina=1`, `tamanho=10`) |
| Vendas, menor preço primeiro | `/vendas?ordem=preco&direcao=asc` |
| Vendas, maior preço primeiro | `/vendas?ordem=preco&direcao=desc` |
| Vendas, mais recentes primeiro | `/vendas?ordem=data&direcao=desc` |
| Doações, mais antigas primeiro | `/doacoes?ordem=data&direcao=asc` |
| Busca completa do professor | `/vendas?categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=2&tamanho=25` |

### Política de Histórico do Navegador
- **Navegação padrão (`push`)**: aplicar/remover categoria, aplicar faixa de preço, clicar em `"Limpar filtros"`, alterar ordenação, direção, tamanho ou página. Garante suporte a Voltar/Avançar.
- **Substituição (`{ replace: true }`)**: correção automática de parâmetros inválidos na URL, remoção de `precoMin`/`precoMax`/`ordem=preco` em `/doacoes`, ajuste de `pagina` após resposta quando `pagina > totalPaginas` (ou `total === 0 && pagina > 1`), e retorno para `/login` em caso de sessão expirada.

---

## 3. Contrato da Camada de Serviços e Isolamento das Pendências

Assinaturas previstas como extensão em `src/services/api/anunciosService.ts`:

```ts
export function converterPrecoParaApi(valorEmReais: number): number;
export function converterPrecoDaApi(valorDaApi: unknown): number | null;
export function montarQueryBuscaAnuncios(params: BuscaAnunciosParams): string;
export function normalizarAnuncioResumo(payload: AnuncioResumo): AnuncioResumo;
export function normalizarPaginaAnuncios(
  payload: PaginaAnuncioResumo,
  fallbackPagina: number,
  fallbackTamanho: TamanhoPagina,
): PaginaAnuncioResumo;

export async function buscarAnuncios(
  params: BuscaAnunciosParams,
  signal?: AbortSignal,
): Promise<PaginaAnuncioResumo>;
```

| Pendência contratual | Onde é resolvida/isolada | Comportamento padrão antes da checagem local |
| --- | --- | --- |
| **(1) Nomes exatos dos query params de `GET /anuncios`** | `montarQueryBuscaAnuncios` (`anunciosService.ts`) | Usa exatamente `modalidade`, `categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina`, `tamanho` de `docs/open-api.json` |
| **(2) Preço em reais vs. centavos nos filtros e itens** | `converterPrecoParaApi` e `converterPrecoDaApi` (`anunciosService.ts`) | Passa e lê em reais conforme `docs/open-api.json`; se a API usar centavos (`V1__schema.sql`), converter `* 100` e `/ 100` apenas nessas duas funções |
| **(3) Campos reais devolvidos por item em `itens[]`** | `normalizarAnuncioResumo` e `normalizarPaginaAnuncios` (`anunciosService.ts`) | Mapeia `AnuncioResumo` garantindo `preco` nulo em doação, `capaUrl` segura (`string \| null`) e arrays/totais numéricos válidos |
| **(4) Reação da API a inválidos (`400` vs. correção automática)** | `parseBuscaUrl` (`buscaAnunciosUrl.ts`) + `useBuscaAnuncios.ts` | Normaliza antes de chamar a API e reage a `totalPaginas` menor ou erro `400` sem loop |
| **(5) Formato real das respostas de erro** | `normalizarErroApi` (`apiClient.ts`) | Extrai `mensagem`/`campos` (ou `message`/`detail`/`error`) preservando fallback amigável em português |

---

## 4. Contratos dos Componentes de UI Puros (Storybook)

### 4.1 `AnuncioCard` (`src/components/ui/AnuncioCard/AnuncioCard.tsx`)
Componente puro de apresentação; **não contém `<Link>` nem botões internos** (a página envolve o card inteiro em `<Link to="/anuncios/:id">` para que o clique em qualquer área navegue sem links aninhados).

```ts
export interface AnuncioCardProps {
  titulo: string;
  capaUrl: string | null;
  categoriaNome: string;
  estadoConservacaoRotulo: string;
  estadoConservacaoVariant?: StatusBadgeVariant;
  anuncianteNome: string;
  dataPublicacaoFormatada: string;
  precoFormatado?: string | null; // Exibido apenas em vendas (omitido/null em doações)
}
```

### 4.2 `Pagination` (`src/components/ui/Pagination/Pagination.tsx`)

```ts
export interface PaginationProps {
  paginaAtual: number;
  totalPaginas: number;
  totalItens: number;
  aoMudarPagina: (novaPagina: number) => void;
  desabilitada?: boolean;
}
```

### 4.3 `EmptyState` (`src/components/ui/EmptyState/EmptyState.tsx`)

```ts
export interface EmptyStateProps {
  titulo: string;
  descricao: string;
  acao?: ReactNode; // Permite botão ("Limpar filtros") ou Link ("Publicar anúncio" -> /anuncios/novo) sem acoplar o componente ao Router
}
```

### 4.4 Ajuste Retrocompatível em `SelectField` (`src/components/ui/SelectField/SelectField.tsx`)
Acrescentar apenas a prop opcional `includeEmptyOption?: boolean` (padrão `true`). Quando `false`, não renderiza `<option value="">{resolvedPlaceholder}</option>`, permitindo reutilizar `SelectField` também para `ordem`, `direcao` e `tamanho` sem quebrar nenhum uso existente de RF01/RF03.
