# Contratos de Interface: RF03 – Anúncios

**Feature**: `002-rf03-anuncios` | **Fontes**: `docs/open-api.json`, `docs/backend.md`, `docs/etapa-1.md`, `specs/002-rf03-anuncios/spec.md`

---

## 1. Contrato HTTP Consumido (Apenas Endpoints do RF03)

Base URL: `VITE_API_URL` (padrão local: `http://localhost:8080`), gerenciada exclusivamente por `src/services/api/apiClient.ts`.

### 1.1 `GET /categorias` (Público)
- **Propósito**: Obter dinamicamente a lista de categorias de anúncio cadastradas no backend (`FR-002`).
- **Autenticação**: Nenhuma (`security: []`).
- **Resposta `200 OK`**: `Categoria[]` (`Array<{ id: number; nome: string; slug: string }>`).
- **Chamada no frontend**: `src/services/api/categoriasService.ts` → hook local `useCategorias()` (fora do Redux).

### 1.2 `GET /estados-conservacao` (Público)
- **Propósito**: Obter dinamicamente os estados de conservação aceitos (`novo`, `seminovo`, `usado` com rótulo oficial) (`FR-002`).
- **Autenticação**: Nenhuma (`security: []`).
- **Resposta `200 OK`**: `OpcaoEstadoConservacao[]` (`Array<{ valor: 'novo' | 'seminovo' | 'usado'; rotulo: string }>`).
- **Chamada no frontend**: `src/services/api/estadosConservacaoService.ts` → hook local `useEstadosConservacao()` (fora do Redux).

### 1.3 `POST /anuncios` (Autenticado)
- **Propósito**: Criar e publicar imediatamente um novo anúncio no estado `ativo` (`FR-003` a `FR-006`).
- **Autenticação**: Obrigatória (`Authorization: Bearer <token>`).
- **Corpo (`multipart/form-data`)**: `NovoAnuncioForm`:
  - `titulo` (`string`, até 100 chars)
  - `descricao` (`string`, até 2000 chars)
  - `modalidade` (`'venda' | 'doacao'`)
  - `preco` (`number` opcional; obrigatório `> 0` em vendas; omitido em doações)
  - `estadoConservacao` (`'novo' | 'seminovo' | 'usado'`)
  - `categoriaId` (`integer`)
  - `localEntrega` (`string`, até 200 chars)
  - `fotos` (`File[]`, de 1 a 10 imagens JPEG/PNG/WebP até 5 MB cada)
  - `capaIndice` (`integer`, posição base 0 em `fotos`, padrão `0`)
- **Respostas**:
  - `201 Created`: `AnuncioDetalhe`
  - `400 Bad Request`: dados inválidos (**Pendência 4**)
  - `413 Payload Too Large`: foto maior que 5 MB (**Pendência 4 e 5**)
- **Chamada no frontend**: `anunciosService.criarAnuncio` → thunk `criarAnuncio` em `anunciosSlice`.

### 1.4 `GET /anuncios/{id}` (Autenticado)
- **Propósito**: Buscar os detalhes completos de um anúncio em qualquer estado (`FR-007`, `FR-009`, `FR-015`).
- **Autenticação**: Obrigatória (`Authorization: Bearer <token>`).
- **Respostas**:
  - `200 OK`: `AnuncioDetalhe` *(nota: bloco `200` omitido em `docs/open-api.json`, validado na **Pendência 3**)*
  - `404 Not Found`: anúncio não encontrado (mapeado para `naoEncontrado = true` no `anunciosSlice` para exibir tela dedicada `"Anúncio não encontrado"`, distinto de erro de rede/`5xx`).
- **Chamada no frontend**: `anunciosService.buscarAnuncioPorId` → thunk `buscarAnuncio` em `anunciosSlice`.

### 1.5 `PUT /anuncios/{id}` (Autenticado — Somente o Anunciante)
- **Propósito**: Editar os dados e fotos de um anúncio existente (`FR-011` a `FR-013`).
- **Autenticação**: Obrigatória (`Authorization: Bearer <token>`).
- **Corpo (`multipart/form-data`)**: `EdicaoAnuncioForm`:
  - `titulo`, `descricao`, `modalidade` (inalterada na edição), `preco` (em vendas), `estadoConservacao`, `categoriaId`, `localEntrega`
  - `fotosMantidas` (`integer[]`): IDs das fotos atuais mantidas na ordem de exibição (as omitidas são removidas)
  - `fotos` (`File[]`): novas fotos adicionadas (exibidas após as mantidas; total de 1 a 10)
  - `capaId` (`integer`, opcional): ID de foto mantida escolhida como capa
  - `capaIndice` (`integer`, opcional): posição base 0 em `fotos` da nova foto escolhida como capa
- **Respostas**:
  - `200 OK`: `AnuncioDetalhe`
  - `400 Bad Request`: dados inválidos (**Pendência 4**)
  - `403 Forbidden`: estudante não é o anunciante (**Pendência 4**)
  - `404 Not Found`: anúncio não encontrado
  - `413 Payload Too Large`: foto maior que 5 MB
- **Chamada no frontend**: `anunciosService.editarAnuncio` → thunk `editarAnuncio` em `anunciosSlice`.

### 1.6 `PATCH /anuncios/{id}/estado` (Autenticado — Somente o Anunciante)
- **Propósito**: Alterar o estado do anúncio dentro dos valores aceitos para sua modalidade (`FR-014`).
- **Autenticação**: Obrigatória (`Authorization: Bearer <token>`).
- **Corpo (`application/json`)**: `AlterarEstadoRequest` (`{ "estado": "ativo" | "pausado" | "reservado" | "vendido" | "concluido" }`).
- **Respostas**:
  - `200 OK`: `AnuncioDetalhe`
  - `400 Bad Request`: estado inválido para a modalidade
  - `403 Forbidden`: estudante não é o anunciante
  - `404 Not Found`: anúncio não encontrado
- **Chamada no frontend**: `anunciosService.alterarEstadoAnuncio` → thunk `alterarEstadoAnuncio` em `anunciosSlice`.

### 1.7 Endpoints Fora do Escopo do RF03
- `GET /anuncios` (busca/listagem — RF04)
- `GET /usuarios/{id}` e `GET /usuarios/{id}/anuncios` (perfil — RF02; o RF03 apenas renderiza `<Link to="/usuarios/:id">` usando os dados já contidos em `AnuncioDetalhe.anunciante`).

---

## 2. Isolamento das Pendências Contratuais na Camada de Serviços e `apiClient`

| Pendência a Verificar na API Local | Função/Arquivo de Isolamento | Comportamento Defensivo Adotado |
| --- | --- | --- |
| **(1) Formato exato do `multipart/form-data` no `POST` e `PUT`** | `montarFormDataCriacao` e `montarFormDataEdicao` em `src/services/api/anunciosService.ts` | Serializa campos em `FormData` com chaves simples (`fotos`, `fotosMantidas`, `preco` numérico com ponto), omitindo campos nulos/vazios (`preco` em doação, `capaId`/`capaIndice` não aplicáveis). Se a API local exigir formato distinto para array/decimal, altera-se apenas essas duas funções. |
| **(2) Remoção de fotos existentes e definição da capa no `PUT`** | `montarFormDataEdicao` em `src/services/api/anunciosService.ts` | Envia cada ID mantido em `fotosMantidas` e apenas o identificador correspondente da capa (`capaId` para foto mantida ou `capaIndice` para foto nova). Trata localmente o caso de remoção total das antigas quando há novas fotos. |
| **(3) Presença de `anunciante.id` no detalhe do anúncio** | `normalizarAnuncioDetalhe` em `src/services/api/anunciosService.ts` e `ehAnuncianteDono` em `src/utils/anuncioValidators.ts` | Garante leitura segura de `anunciante.id` nas respostas de `GET`/`POST`/`PUT`/`PATCH` e compara estritamente com `auth.usuario.id` (assumindo `false` quando ausente para não expor controles do dono indevidamente). |
| **(4) Formato real das respostas de erro (`400`, `403`, `404`, `413`, `5xx`)** | `normalizarErroApi` e `mensagemPadraoPorStatus` em `src/services/api/apiClient.ts` | Extrai `{ mensagem, campos }` quando presente, aceita fallbacks (`message`, `detail`, `error`, texto puro) e fornece mensagens em português por status HTTP (adicionando suporte explícito ao status `413`). |
| **(5) Limites reais de fotos e textos** | Constantes e validadores em `src/utils/anuncioValidators.ts` + exibição de `ApiError.campos` no formulário | Centraliza constantes (`100`, `2000`, `200`, `1..10`, `5 MB`, JPEG/PNG/WebP) em um único arquivo e repassa qualquer rejeição de campo devolvida pela API (`ApiError.campos`) diretamente aos campos da tela. |

---

## 3. Contratos dos Novos Componentes de UI Puros (Storybook)

Nenhum componente abaixo acessa a API, `fetch`, `localStorage` ou Redux.

### 3.1 `TextAreaField` (`src/components/ui/TextAreaField/`)
```typescript
export interface TextAreaFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
  onBlur?: FocusEventHandler<HTMLTextAreaElement>;
  placeholder?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  rows?: number;
  showCharCount?: boolean;
}
```
- **Stories obrigatórias**: padrão, com contador próximo ao limite, com erro de validação, desabilitado.

### 3.2 `StatusBadge` (`src/components/ui/StatusBadge/`)
```typescript
export type StatusBadgeVariant = 'success' | 'warning' | 'info' | 'neutral';

export interface StatusBadgeProps {
  label: string;
  variant?: StatusBadgeVariant;
}
```
- **Stories obrigatórias**: variantes para os estados do RF03 (`Ativo`, `Pausado`, `Reservado`, `Vendido`, `Concluído`) e modalidades (`Venda`, `Doação`).

### 3.3 `PhotoManager` (`src/components/ui/PhotoManager/`)
```typescript
export interface PhotoManagerItem {
  chaveLocal: string;
  urlPreview: string;
  capa: boolean;
  origem: 'existente' | 'nova';
  nomeArquivo?: string;
}

export interface PhotoManagerProps {
  id: string;
  label: string;
  items: PhotoManagerItem[];
  maxPhotos?: number; // padrão 10
  accept?: string; // padrão 'image/jpeg,image/png,image/webp'
  error?: string;
  helperText?: string;
  disabled?: boolean;
  onAddFiles: (files: File[]) => void;
  onRemoveItem: (chaveLocal: string) => void;
  onSelectCover: (chaveLocal: string) => void;
}
```
- **Regras de UI**: exibe pré-visualizações em grade, destaca a foto marcada como capa, oferece botões `"Definir como capa"` e `"Remover"` em cada foto, trata `onError` em miniaturas exibindo placeholder legível em português, e **não** inclui controles de reordenação manual.
- **Stories obrigatórias**: vazio (0 fotos), com 1 foto (capa automática), com múltiplas fotos (existentes + novas e troca de capa), limite máximo (10 fotos — botão de adicionar desabilitado), com erro de validação e desabilitado.

### 3.4 `PhotoGallery` (`src/components/ui/PhotoGallery/`)
```typescript
export interface PhotoGalleryItem {
  id: string | number;
  url: string;
  capa?: boolean;
  alt?: string;
}

export interface PhotoGalleryProps {
  items: PhotoGalleryItem[];
  tituloAnuncio: string;
  onReloadImages?: () => void;
}
```
- **Regras de UI**: inicia na foto com `capa === true` (ou na primeira foto se não houver capa marcada), permite alternar via miniaturas e controles Anterior/Próxima, e caso uma `<img>` falhe ao carregar (ex.: URL assinada expirada após 1 hora), exibe estado visual amigável em português com botão opcional `"Recarregar fotos"` (`onReloadImages`).
- **Stories obrigatórias**: foto única, múltiplas fotos com capa selecionada, falha no carregamento de imagem (fallback + botão de recarga).
