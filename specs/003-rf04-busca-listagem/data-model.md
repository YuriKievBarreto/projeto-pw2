# Modelo de Dados e Estado: RF04 – Busca e Listagem

**Feature**: `003-rf04-busca-listagem` | **Fontes**: `docs/open-api.json`, `docs/backend.md`, `docs/api/V1__schema.sql`, `docs/etapa-1.md`, `specs/003-rf04-busca-listagem/spec.md`

---

## 1. Entidades e Tipos TypeScript (`src/types/anuncio.ts`)

Os tipos base criados no RF03 (`Categoria`, `EstadoConservacaoValor`, `ModalidadeAnuncio`, `EstadoAnuncio`) **são reaproveitados diretamente**. Apenas os tipos de listagem e busca definidos em `docs/open-api.json` e `docs/backend.md` são acrescentados ao mesmo módulo:

| Tipo | Campos e Tipos | Origem / Observação |
| --- | --- | --- |
| `AnuncianteResumo` | `id: number`, `nome: string` | Schema `AnuncianteResumo` em `docs/open-api.json` |
| `AnuncioResumo` | `id: number`, `titulo: string`, `modalidade: ModalidadeAnuncio`, `preco: number \| null`, `estado: EstadoAnuncio`, `estadoConservacao: EstadoConservacaoValor`, `categoria: Categoria`, `capaUrl: string \| null`, `anunciante: AnuncianteResumo`, `publicadoEm: string` | Schema `AnuncioResumo` em `docs/open-api.json`; `capaUrl` admite `null` por segurança na normalização (Pendência 3) |
| `PaginaAnuncioResumo` | `itens: AnuncioResumo[]`, `pagina: number`, `tamanho: number`, `total: number`, `totalPaginas: number` | Schema `PaginaAnuncioResumo` em `docs/open-api.json` e seção Paginação de `docs/backend.md` |
| `OrdemBusca` | `'data' \| 'preco'` | Valores oficiais do parâmetro `ordem` em `GET /anuncios` |
| `DirecaoBusca` | `'asc' \| 'desc'` | Valores oficiais do parâmetro `direcao` em `GET /anuncios` |
| `TamanhoPagina` | `5 \| 10 \| 25 \| 50` | Valores aceitos para `tamanho` em `docs/backend.md` e `docs/etapa-1.md` |
| `BuscaAnunciosParams` | `modalidade: ModalidadeAnuncio`, `categoria?: string`, `precoMin?: number`, `precoMax?: number`, `ordem: OrdemBusca`, `direcao: DirecaoBusca`, `pagina: number`, `tamanho: TamanhoPagina` | Parâmetros enviados à camada de serviço (`buscarAnuncios`) |

### Regras de Invariantes do Contrato e Schema
- Em `/vendas`, apenas anúncios com `modalidade === 'venda'` e `estado === 'ativo'` são retornados, sempre com `preco > 0` (no banco, `preco_centavos > 0` em `V1__schema.sql`).
- Em `/doacoes`, apenas anúncios com `modalidade === 'doacao'` e `estado === 'ativo'` são retornados, com `preco === null` (no banco, `preco_centavos IS NULL`).
- `publicadoEm` chega em texto ISO 8601 (UTC).
- `capaUrl` é uma URL assinada válida por **1 hora** e permanece estritamente em memória na página atual.

---

## 2. Modelo de Estado da URL (`src/utils/buscaAnunciosUrl.ts`)

A URL (`URLSearchParams`) é a fonte única da verdade da busca. O módulo `buscaAnunciosUrl.ts` concentra parsing, normalização, validação e serialização pura dos parâmetros.

### 2.1 Estruturas de Parsing e Critérios

| Estrutura | Campos | Descrição |
| --- | --- | --- |
| `CriteriosBuscaNormalizados` | `modalidade: ModalidadeAnuncio`, `categoria: string \| null`, `precoMin: number \| null`, `precoMax: number \| null`, `ordem: OrdemBusca`, `direcao: DirecaoBusca`, `pagina: number`, `tamanho: TamanhoPagina` | Estado canônico derivado dos query params da URL |
| `ResultadoParseBuscaUrl` | `criterios: CriteriosBuscaNormalizados`, `precisaSubstituirUrl: boolean`, `searchParamsNormalizados: URLSearchParams`, `faixaPrecoInvertida: boolean` | Indica se a URL atual difere da canônica (para acionar `{ replace: true }`) e se `precoMin > precoMax` |

### 2.2 Tabela de Regras por Parâmetro da Query String

| Parâmetro | Valores aceitos | Valor padrão quando ausente ou inválido | Regras de normalização e modalidade |
| --- | --- | --- | --- |
| `categoria` | String não vazia correspondente a um `slug` | `null` (todas as categorias) | Espaços aparados; string vazia removida da URL (`precisaSubstituirUrl = true`). Existência verificada apenas após `useCategorias()` concluir sem erro |
| `precoMin` *(só vendas)* | Número `>= 0` com até 2 casas decimais (`parsePrecoReais`) | `null` (removido se negativo, `NaN`, infinito ou não numérico) | Ignorado e removido da URL em `/doacoes`. Vírgula aceita na digitação; URL grava número limpo com ponto decimal (ex.: `10`, `10.5`) |
| `precoMax` *(só vendas)* | Número `>= 0` com até 2 casas decimais (`parsePrecoReais`) | `null` (removido se negativo, `NaN`, infinito ou não numérico) | Ignorado e removido da URL em `/doacoes`. Se `precoMin !== null && precoMax !== null && precoMin > precoMax`, marca `faixaPrecoInvertida = true` sem descartar nem consultar API |
| `ordem` | `'data'` \| `'preco'` em `/vendas`; apenas `'data'` em `/doacoes` | `'data'` | Se `ordem=preco` em `/doacoes` ou qualquer valor fora do enum, normaliza para `'data'` (removendo parâmetro inválido ou ajustando para padrão) com `precisaSubstituirUrl = true` |
| `direcao` | `'asc'` \| `'desc'` | `'asc'` quando `ordem === 'preco'`; `'desc'` quando `ordem === 'data'` ou ausente | Qualquer valor fora de `'asc' \| 'desc'` assume o padrão dependente de `ordem` |
| `pagina` | Inteiro `>= 1` (`/^\d+$/`) | `1` (e ajustado para `totalPaginas` após resposta da API quando `pagina > totalPaginas > 0`) | `<= 0`, decimal, `NaN` ou texto inválido normalizam para `1` com `precisaSubstituirUrl = true` |
| `tamanho` | `5`, `10`, `25` ou `50` | `10` | Qualquer outro número ou texto inválido normaliza para `10` com `precisaSubstituirUrl = true` |

### 2.3 Operações de Atualização de URL
- **Trocar `categoria`**: grava novo `slug` (ou remove quando vazio) e define `pagina = 1`; navega com histórico padrão (`push`).
- **Aplicar faixa de preço (`Aplicar` / `Enter` em `/vendas`)**: faz parsing com `parsePrecoReais`; se texto preenchido for inválido (`null`), sinaliza erro local nos inputs sem alterar a URL; se `precoMin > precoMax`, sinaliza faixa invertida sem chamar a API; se válido, grava `precoMin`/`precoMax` limpos com ponto na URL e define `pagina = 1`.
- **Limpar filtros**: remove `categoria`, `precoMin` e `precoMax`, define `pagina = 1` e **mantém** `ordem`, `direcao` e `tamanho`.
- **Trocar `ordem` / `direcao` / `tamanho`**: atualiza o parâmetro alterado (ao trocar `ordem` de `data` para `preco` sem direção explícita compatível ou como padrão natural ao escolher nova métrica, aplica `asc` para `preco` e `desc` para `data`, preservando direção quando o usuário altera o seletor de direção) e redefine `pagina = 1`.
- **Trocar `pagina`**: mantém todos os filtros, ordenação e `tamanho`, alterando apenas `pagina`.
- **Normalização automática (URL inválida / parâmetros de venda em `/doacoes` / página pós-resposta acima do `totalPaginas`)**: chama `setSearchParams(nextParams, { replace: true })`.

---

## 3. Modelo de Estado Local (SEM Redux)

Conforme `docs/etapa-1.md`, **não há slice Redux para o RF04**. Todo estado reside em hooks locais e componentes de página:

### 3.1 Estado da Busca (`src/hooks/useBuscaAnuncios.ts`)

| Campo | Tipo | Papel |
| --- | --- | --- |
| `resultado` | `PaginaAnuncioResumo \| null` | Última página válida recebida **para a modalidade atual** |
| `carregandoInicial` | `boolean` | `true` enquanto não há `resultado` em tela e a requisição está em andamento |
| `atualizando` | `boolean` | `true` quando já existe `resultado` visível da mesma modalidade e nova página/filtro está carregando |
| `erro` | `ApiError \| null` | Erro da listagem para exibição com botão `"Tentar novamente"` (nunca preenchido para status `401` nem para abortamento) |
| `recarregar` | `() => void` | Incrementa contador local para reexecutar a busca com os mesmos parâmetros |

### 3.2 Fluxo e Transições de Estado

```text
URL muda ou recarregar()
   ├─► Modalidade trocada (/vendas <-> /doacoes)?
   │      └─ Sim: zera `resultado = null` imediatamente (nunca exibe itens da outra modalidade)
   ├─► `precisaSubstituirUrl === true`?
   │      └─ Sim: setSearchParams(searchParamsNormalizados, { replace: true }) antes de consultar API
   ├─► `faixaPrecoInvertida === true`?
   │      └─ Sim: não consulta API; zera carregando/atualizando; UI exibe AlertMessage warning em português
   └─► Dispara GET /anuncios (AbortController + requestId++)
          ├─► Abortado ou requestId obsoleto ─► descarta resposta/erro
          ├─► Erro HTTP 401 ─► apiClient dispara onSessaoExpirada() ─► ProtectedStudentRoute redireciona p/ /login; hook não grava erro local
          ├─► Erro (rede / 5xx / 400) ─► grava `erro`, desativa spinners; UI exibe AlertMessage + "Tentar novamente"
          ├─► Sucesso com `totalPaginas > 0 && pagina > totalPaginas` ─► NÃO grava itens vazios em `resultado`; substitui URL (`pagina = totalPaginas`, { replace: true })
          ├─► Sucesso com `total === 0 && pagina > 1` ─► NÃO grava itens vazios com página inválida; substitui URL (`pagina = 1`, { replace: true })
          └─► Sucesso válido ─► grava `resultado`, `erro = null`, `carregandoInicial = false`, `atualizando = false`
```

### 3.3 Estado das Categorias (`src/hooks/useCategorias.ts`) e Matriz de Aviso

Reutiliza `UseCategoriasResultado` (`{ categorias, carregando, erro, recarregar }`):

| Estado de `useCategorias()` | Comportamento do seletor de categoria | Aviso de `categoria` inexistente da URL | Impacto na listagem (`GET /anuncios`) |
| --- | --- | --- | --- |
| `carregando === true` | Exibe estado de carregamento no seletor | **Não exibe** (aguarda lista oficial) | Carrega normalmente com `categoria` da URL |
| `erro !== null` | Exibe aviso de erro no filtro + botão `"Tentar novamente"` | **Não exibe** (evita falso positivo) | Carrega e pagina normalmente usando `categoria` da URL |
| Concluído (`!carregando && !erro`) e `categorias.length === 0` | Seletor informa nenhuma categoria disponível | **Não exibe** falso aviso caso lista esteja vazia ou informa ausência | Listagem segue operacional |
| Concluído (`!carregando && !erro`) e `categorias.length > 0` | Lista dinâmica com opção `"Todas as categorias"` + opções por `slug` | Se `criterios.categoria` não existir em `categorias`, exibe `AlertMessage` (`variant="warning"`) em português | Listagem segue exibindo o retorno da API ou estado vazio com `"Limpar filtros"` |

### 3.4 Rascunho Local da Faixa de Preço (`/vendas`)

- `precoMinInput: string`, `precoMaxInput: string` e `erroPrecoInput: string | null` vivem em estado local da barra de filtros / página.
- Sempre que `criterios.precoMin` ou `criterios.precoMax` mudam via URL (ex.: navegação pelo histórico, recarregamento ou `"Limpar filtros"`), os inputs locais são ressincronizados (`formatarNumeroParaCampoBusca(valor)` sem prefixo `R$`, ex.: `"10"` ou `"10,50"`).
- Ao clicar em `"Aplicar"` ou enviar o formulário (`Enter`), `parsePrecoReais` valida ambos os campos antes de alterar a URL.

---

## 4. Regras de Exibição e Formatação

- **Preço em reais**:
  - Nos cartões de `/vendas`: `formatarPrecoBRL(item.preco)` (`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` → ex.: `R$ 80,00`, `R$ 10,50`).
  - Nos cartões de `/doacoes`: preço nunca é exibido.
  - Nos parâmetros da URL: número decimal limpo com ponto (`10` ou `10.5`).
- **Estado de conservação**: mapeado para rótulo legível em português (`novo` → `"Novo"`, `seminovo` → `"Seminovo"`, `usado` → `"Usado"`).
- **Data de publicação**: convertida de ISO 8601 (UTC) com `Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })` (fallback seguro para string original caso inválida).
- **Mensagens exatas de estado vazio**:
  - Sem filtros ativos (`!categoria && precoMin === null && precoMax === null`): título/mensagem `"Nenhum anúncio publicado nesta modalidade"` com ação para `/anuncios/novo`.
  - Com filtros ativos: título/mensagem `"Nenhum anúncio encontrado para os filtros aplicados"` com ação `"Limpar filtros"`.
- **Fotos de capa**: `capaUrl` tem validade de 1 hora e nunca é salva em storage ou URL; `AnuncioCard` exibe fallback visual `"Foto indisponível"` se `capaUrl` for nula/vazia ou falhar em `onError`.
