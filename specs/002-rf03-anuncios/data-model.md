# Modelo de Dados e Estado (Fase 1): RF03 – Anúncios

**Feature**: `002-rf03-anuncios` | **Fontes**: [spec.md](spec.md), [docs/open-api.json](../../docs/open-api.json), [docs/api/V1__schema.sql](../../docs/api/V1__schema.sql), [docs/etapa-1.md](../../docs/etapa-1.md)

---

## 1. Tipos de Domínio e DTOs da API (`src/types/anuncio.ts`)

### 1.1 Listas Dinâmicas e Enumerações

```typescript
export interface Categoria {
  id: number;
  nome: string;
  slug: string;
}

export type EstadoConservacaoValor = 'novo' | 'seminovo' | 'usado';

export interface OpcaoEstadoConservacao {
  valor: EstadoConservacaoValor;
  rotulo: string;
}

export type ModalidadeAnuncio = 'venda' | 'doacao';

export type EstadoAnuncioVenda = 'ativo' | 'pausado' | 'reservado' | 'vendido';
export type EstadoAnuncioDoacao = 'ativo' | 'pausado' | 'reservado' | 'concluido';
export type EstadoAnuncio = EstadoAnuncioVenda | EstadoAnuncioDoacao;
```

### 1.2 Detalhe do Anúncio (`AnuncioDetalhe`)

Alinhado ao schema `AnuncioDetalhe` de `docs/open-api.json`:

```typescript
export interface FotoAnuncio {
  id: number;
  url: string; // URL assinada pela API, válida por 1 hora (não persistir)
  capa: boolean;
}

export interface PerfilAnunciante {
  id: number;
  nome: string;
  curso: Curso | null;
  telefone: string | null;
  fotoUrl: string | null; // URL assinada, válida por 1 hora (não persistir)
}

export interface AnuncioDetalhe {
  id: number;
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco: number | null; // Em reais (> 0 em vendas; null em doações)
  estado: EstadoAnuncio;
  estadoConservacao: EstadoConservacaoValor;
  categoria: Categoria;
  localEntrega: string;
  capaUrl: string; // URL assinada da foto de capa, válida por 1 hora
  fotos: FotoAnuncio[]; // Fotos na ordem de exibição
  anunciante: PerfilAnunciante;
  publicadoEm: string; // ISO 8601 UTC
  atualizadoEm: string; // ISO 8601 UTC
}
```

### 1.3 Payloads de Requisição (Isolados em `anunciosService.ts`)

```typescript
export interface NovoAnuncioPayload {
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco?: number | null; // Obrigatório > 0 em venda; omitido em doação
  estadoConservacao: EstadoConservacaoValor;
  categoriaId: number;
  localEntrega: string;
  fotos: File[]; // 1 a 10 arquivos JPEG/PNG/WebP até 5 MB cada
  capaIndice: number; // Índice base 0 em `fotos` (padrão 0)
}

export interface EdicaoAnuncioPayload {
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio; // Mantida igual à criação (campo somente leitura na UI)
  preco?: number | null; // Obrigatório > 0 em venda; omitido em doação
  estadoConservacao: EstadoConservacaoValor;
  categoriaId: number;
  localEntrega: string;
  fotosMantidas: number[]; // IDs das fotos existentes mantidas, na ordem original
  fotos: File[]; // Novas fotos adicionadas após as mantidas (total 1 a 10)
  capaId?: number; // Definido se a capa escolhida for uma foto mantida
  capaIndice?: number; // Definido se a capa escolhida for uma foto nova (índice em `fotos`)
}

export interface AlterarEstadoRequest {
  estado: EstadoAnuncio;
}
```

---

## 2. Estado Global no Redux (`anunciosSlice`)

Conforme `docs/etapa-1.md` e a Constituição (Princípio III), o slice `anuncios` armazena apenas o anúncio em detalhe e o status/erros das requisições:

```typescript
export interface AnunciosState {
  anuncioAtual: AnuncioDetalhe | null;
  statusBusca: StatusAssincrono;
  erroBusca: ApiError | null;
  naoEncontrado: boolean; // True apenas em 404 ou ID inválido na rota (diferente de falha de rede/servidor)
  statusSalvamento: StatusAssincrono;
  erroSalvamento: ApiError | null;
  statusAlteracaoEstado: StatusAssincrono;
  erroAlteracaoEstado: ApiError | null;
}
```

### 2.1 Transições de Estado por Thunk

| Thunk / Ação | `pending` | `fulfilled` | `rejected` |
| --- | --- | --- | --- |
| `buscarAnuncio(id)` | `statusBusca = 'loading'`, `erroBusca = null`, `naoEncontrado = false`, `anuncioAtual = null` (quando muda o `id` ou antes de carregar nova rota) | `statusBusca = 'succeeded'`, `anuncioAtual = payload`, `erroBusca = null`, `naoEncontrado = false` | Se `status === 404`: `statusBusca = 'failed'`, `naoEncontrado = true`, `erroBusca = payload`, `anuncioAtual = null`. Se rede/`5xx`/outro erro: `statusBusca = 'failed'`, `naoEncontrado = false`, `erroBusca = payload`. |
| `criarAnuncio(dados)` | `statusSalvamento = 'loading'`, `erroSalvamento = null` | `statusSalvamento = 'succeeded'`, `anuncioAtual = payload`, `naoEncontrado = false`, `erroSalvamento = null` | `statusSalvamento = 'failed'`, `erroSalvamento = payload` |
| `editarAnuncio({ id, dados })` | `statusSalvamento = 'loading'`, `erroSalvamento = null` | `statusSalvamento = 'succeeded'`, `anuncioAtual = payload`, `naoEncontrado = false`, `erroSalvamento = null` | `statusSalvamento = 'failed'`, `erroSalvamento = payload` (mantém `anuncioAtual` se já carregado; se `404` no `PUT`, informa erro ou trata inexistência) |
| `alterarEstadoAnuncio({ id, estado })` | `statusAlteracaoEstado = 'loading'`, `erroAlteracaoEstado = null` | `statusAlteracaoEstado = 'succeeded'`, `anuncioAtual = payload`, `erroAlteracaoEstado = null` | `statusAlteracaoEstado = 'failed'`, `erroAlteracaoEstado = payload` (mantém `anuncioAtual` e o estado anterior na UI) |
| `limparAnuncioAtual()` | — | Reseta `anuncioAtual`, status e erros para `idle`/`null`/`false` | — |
| `limparErrosAnuncio()` | — | Zera `erroBusca`, `erroSalvamento`, `erroAlteracaoEstado` | — |
| `sair.fulfilled` / `sessaoExpiradaEmUsoAtivo` | — | Reseta todo `AnunciosState` para `initialState` (evita vazar anúncio em memória entre sessões) | — |

---

## 3. Estado Local de Página e Hooks (Fora do Redux)

### 3.1 Hooks de Listas Auxiliares (`src/hooks/`)

- `useCategorias()`: `{ categorias: Categoria[], carregando: boolean, erro: string | null, recarregar: () => void }`
- `useEstadosConservacao()`: `{ estadosConservacao: OpcaoEstadoConservacao[], carregando: boolean, erro: string | null, recarregar: () => void }`
- Ambos seguem o padrão de `useCursos.ts`, usando `AbortController` e sem armazenar dados na store Redux.

### 3.2 Estado Local do Formulário (`AnuncioForm.tsx`)

O formulário em edição e a pré-visualização das fotos permanecem estritamente em estado local da página:

```typescript
export interface AnuncioFormValores {
  titulo: string;
  descricao: string;
  modalidade: ModalidadeAnuncio;
  preco: string; // Texto digitado pelo estudante (ex.: "80,00" ou "80.00")
  estadoConservacao: string;
  categoriaId: string;
  localEntrega: string;
}

export type FotoGerenciavel =
  | {
      chaveLocal: string; // Ex.: `existente-${id}`
      origem: 'existente';
      id: number;
      urlPreview: string; // URL assinada vinda da API (apenas em memória)
      capa: boolean;
    }
  | {
      chaveLocal: string; // Ex.: `nova-${uuid/contador}`
      origem: 'nova';
      arquivo: File;
      urlPreview: string; // Criada via URL.createObjectURL(arquivo) e revogada ao remover/desmontar
      capa: boolean;
    };

export type CampoAnuncioForm = keyof AnuncioFormValores | 'fotos';
export type ErrosAnuncioForm = Partial<Record<CampoAnuncioForm, string>>;
```

#### Regra de Capa ao Remover Fotos (Criação e Edição)
1. Toda lista não vazia de `FotoGerenciavel` deve ter exatamente **1** item com `capa: true`.
2. Ao adicionar a primeira foto (se não houver nenhuma com `capa: true`), ela assume `capa: true`.
3. Ao remover o item atualmente marcado com `capa: true`, se ainda restar pelo menos 1 foto na lista, o primeiro item restante assume automaticamente `capa: true`.
4. Na edição, ao montar o payload para `PUT /anuncios/{id}`:
   - `fotosMantidas` recebe os `id`s das fotos com `origem === 'existente'` restantes, na ordem original.
   - `fotos` recebe os `arquivo`s das fotos com `origem === 'nova'` restantes, na ordem de adição (exibidas após as mantidas).
   - Se a foto com `capa === true` for `existente`, envia `capaId = foto.id` (sem `capaIndice`).
   - Se a foto com `capa === true` for `nova`, calcula sua posição `0..N-1` dentro do array `fotos` e envia `capaIndice` (sem `capaId`).

---

## 4. Regras de Validação e Matriz de Estados

### 4.1 Regras de Campos (`src/utils/anuncioValidators.ts`)

| Campo | Regra no Formulário (Client-side) | Fonte Documentada |
| --- | --- | --- |
| `titulo` | Obrigatório (não vazio após `trim()`), máximo `100` caracteres | `docs/open-api.json`, `V1__schema.sql` |
| `descricao` | Obrigatória (não vazia após `trim()`), máximo `2.000` caracteres | `docs/open-api.json`, `V1__schema.sql` |
| `modalidade` | Obrigatória (`'venda'` ou `'doacao'`); editável apenas em `/anuncios/novo`; somente leitura em `/anuncios/:id/editar` | `spec.md` + Clarify Q2 |
| `preco` | Obrigatório quando `modalidade === 'venda'`, valor numérico finito `> 0`; oculto e descartado quando `modalidade === 'doacao'` | `docs/etapa-1.md`, `V1__schema.sql` |
| `estadoConservacao` | Obrigatório, deve corresponder a uma opção retornada por `GET /estados-conservacao` | `docs/etapa-1.md`, `docs/backend.md` |
| `categoriaId` | Obrigatório, inteiro positivo presente na lista retornada por `GET /categorias` | `docs/etapa-1.md`, `docs/backend.md` |
| `localEntrega` | Obrigatório (não vazio após `trim()`), máximo `200` caracteres | `docs/open-api.json`, `V1__schema.sql` |
| `fotos` | Entre `1` e `10` fotos (somando mantidas + novas na edição); cada novo arquivo deve ter tipo `image/jpeg`, `image/png` ou `image/webp` e tamanho `<= 5 MB` (`5 * 1024 * 1024` bytes) | `docs/open-api.json`, `docs/etapa-1.md` |

### 4.2 Estados Permitidos por Modalidade (Alternância Livre — Clarify Q1)

| Modalidade | Estados Disponíveis no Seletor | Transições Permitidas | Estado Proibido |
| --- | --- | --- | --- |
| `venda` | `ativo` (`Ativo`), `pausado` (`Pausado`), `reservado` (`Reservado`), `vendido` (`Vendido`) | Livre entre todos os 4 estados (inclusive reativar `vendido`) | `concluido` |
| `doacao` | `ativo` (`Ativo`), `pausado` (`Pausado`), `reservado` (`Reservado`), `concluido` (`Concluído`) | Livre entre todos os 4 estados (inclusive reativar `concluido`) | `vendido` |

### 4.3 Ciclo de Vida de URLs de Foto
- **URLs da API (`foto.url`, `capaUrl`, `anunciante.fotoUrl`)**: válidas por **1 hora** (`docs/backend.md`). Nunca salvas em `localStorage`/`sessionStorage`; mantidas apenas em memória no `anuncioAtual` e atualizadas a cada busca/edição/mudança de estado. Se expirarem durante sessão longa na página de detalhe, o evento `onError` na imagem exibe fallback visual e ação de recarregar o anúncio (`buscarAnuncio(id)`).
- **URLs locais (`URL.createObjectURL`)**: criadas apenas para pré-visualização de arquivos `File` recém-selecionados no `AnuncioForm` e revogadas imediatamente via `URL.revokeObjectURL` ao remover o item ou desmontar o formulário.
