# Modelo de Dados e Estado: RF02 – Perfil (Itens 1 a 3)

**Feature**: `004-rf02-perfil` | **Date**: 2026-11-30  
**Fontes**: [docs/open-api.json](../../docs/open-api.json), [docs/backend.md](../../docs/backend.md), [docs/api/V1__schema.sql](../../docs/api/V1__schema.sql), [src/types/auth.ts](../../src/types/auth.ts), [src/types/anuncio.ts](../../src/types/anuncio.ts)

---

## 1. Tipos de Domínio e DTOs

### 1.1 Reaproveitados sem alteração

- `Curso` em `src/types/curso.ts`: `{ id: number; nome: string }`
- `UsuarioLogado`, `PapelUsuario`, `StatusAssincrono` em `src/types/auth.ts`
- `ApiError` em `src/types/api.ts`: `{ status: number; mensagem: string; campos?: Record<string, string> }`
- `AnuncioResumo`, `PaginaAnuncioResumo`, `EstadoAnuncio`, `EstadoConservacaoValor`, `AnuncianteResumo` em `src/types/anuncio.ts`

> **Nota de coerência**: `PerfilAnunciante` em `src/types/anuncio.ts` já reflete exatamente o schema `#/components/schemas/Perfil` do OpenAPI (`id`, `nome`, `curso`, `telefone`, `fotoUrl`). Para evitar dependência reversa de `auth`/`usuarios` sobre tipos de anúncio, define-se `Perfil` em `src/types/auth.ts` (com estrutura idêntica ao contrato oficial).

### 1.2 Estendidos em `src/types/auth.ts`

```ts
export interface Perfil {
  id: number;
  nome: string;
  curso: Curso | null;
  telefone: string | null;
  fotoUrl: string | null;
}

export interface AtualizarUsuarioRequest {
  nome: string;
  cursoId: number;
  telefone?: string | null;
}
```

Extensão em `AuthState` (`src/types/auth.ts`) — **sem criar slice novo**:

```ts
export interface AuthState {
  usuario: UsuarioLogado | null;
  token: string | null;
  expiraEm: string | null;
  statusRestauracao: StatusAssincrono;
  statusRequisicao: StatusAssincrono;
  erro: ApiError | null;
  avisoSessaoExpirada: string | null;
  // Adições do RF02 para manter edição de dados e troca de foto independentes
  statusAtualizacaoPerfil: StatusAssincrono;
  erroAtualizacaoPerfil: ApiError | null;
  statusAtualizacaoFoto: StatusAssincrono;
  erroAtualizacaoFoto: ApiError | null;
}
```

**Observações do contrato (`V1__schema.sql` + `open-api.json`)**:
- `email`: obrigatório no usuário logado (`UsuarioLogado`), imutável no RF02; exibido como somente leitura em `/perfil` e `/perfil/editar`, **ausente** do schema público `Perfil` (`/usuarios/:id`).
- `curso`: no banco `usuario.curso_id` é obrigatório para `papel = 'estudante'`; tipado como `Curso | null` por compatibilidade com `UsuarioLogado`.
- `telefone`: opcional (`string | null`); quando o estudante limpa o campo na edição, enviar `null` (verificando na Pendência 1 se a API aceita `null` ou `""`).
- `fotoUrl`: `string | null`, URL assinada temporária válida por **1 hora** — **nunca** persistida no navegador.

---

## 2. Estado Local do Perfil e Anúncios (`usePerfil`)

O perfil consultado e sua listagem paginada **não entram no Redux** (ficam no escopo da página via `src/hooks/usePerfil.ts`).

### 2.1 Entrada e Saída de `usePerfil`

```ts
export type ModoPerfil = 'proprio' | 'publico';

export type PerfilExibido = Perfil & {
  email?: string | null;
};

export interface UsePerfilParams {
  modo: ModoPerfil;
  usuarioId: number | null;
  pagina: number;
  habilitado?: boolean;
}

export interface UsePerfilState {
  perfil: PerfilExibido | null;
  carregandoPerfil: boolean;
  erroPerfil: ApiError | null;
  naoEncontrado: boolean;
  anuncios: PaginaAnuncioResumo | null;
  carregandoAnunciosInicial: boolean;
  atualizandoAnuncios: boolean;
  erroAnuncios: ApiError | null;
  recarregarPerfil: () => void;
  recarregarAnuncios: () => void;
}
```

### 2.2 Regras de Transição de Estado

- **ID inválido em `/usuarios/:id`** (`usuarioId === null` no modo `'publico'`):
  - `naoEncontrado = true` imediato; **nenhuma chamada à API** é disparada (`GET /usuarios/{id}` e `GET /usuarios/{id}/anuncios` não são executados).
- **Redirecionamento do próprio ID em `/usuarios/:id`**:
  - `UsuarioPerfilPage` só avalia `idNumerico === usuario.id` quando `statusRestauracao === 'succeeded' && usuario !== null`.
  - Passa `habilitado: !ehProprioPerfil` para `usePerfil`, impedindo chamadas de rede antes de `<Navigate to="/perfil" replace />`.
- **Diferenciação de carregamento, não encontrado, erro e vazio**:
  - `carregandoPerfil`: verdadeiro enquanto a busca de perfil estiver em andamento sem resultado consolidado para o `usuarioId`/`modo` atual.
  - `naoEncontrado`: verdadeiro **apenas** se `usuarioId === null` (ID inválido) ou se a API responder explicitamente `404`.
  - `erroPerfil` / `erroAnuncios`: preenchido em erros de rede (`status === 0`), `5xx` ou `400` (ignorando `401`, tratado pelo `apiClient`); nunca sobrescrito por `naoEncontrado`.
  - Lista vazia: `anuncios !== null && erroAnuncios === null && anuncios.itens.length === 0`.
- **Paginação fixa em `tamanho = 10`**:
  - `pagina` inicia em `1` em estado local da página (sem alterar a URL ao trocar de página e sem seletor de `tamanho`).
  - Se `anuncios.totalPaginas > 0 && pagina > anuncios.totalPaginas`, ajustar `pagina` local para `anuncios.totalPaginas` (ou `1` quando `total === 0 && pagina > 1`).
  - Ao navegar de `/perfil` para `/usuarios/:id` ou entre IDs diferentes, resetar `pagina` local para `1`.
  - Enquanto `atualizandoAnuncios === true` (troca de página com `anuncios !== null`), manter os cartões anteriores visíveis com `aria-busy="true"` e paginação desabilitada.

---

## 3. Estado Local de Edição e Foto (`EditarPerfilPage`)

### 3.1 Formulário de Dados Pessoais

```ts
export interface EditarPerfilFormValores {
  nome: string;
  cursoId: string;
  telefone: string;
}

export type CampoEditarPerfil = keyof EditarPerfilFormValores;
export type ErrosEditarPerfil = Partial<Record<CampoEditarPerfil, string>>;
```

| Campo | Obrigatoriedade | Validação no Cliente (`src/utils/perfilUtils.ts`) | Serialização para `PUT /usuarios/eu` |
| --- | --- | --- | --- |
| `email` | Somente leitura | Não editável (exibido apenas para leitura) | **Não enviado** no payload |
| `nome` | Obrigatório | `trim().length > 0` e `<= 100` | `nome.trim()` |
| `cursoId` | Obrigatório | Inteiro `> 0` presente na lista dinâmica de `useCursos()` | `Number(cursoId)` |
| `telefone` | Opcional | Se `trim().length > 0`, deve casar com `/^[0-9()+\-\s]{8,20}$/` | `telefone.trim().length > 0 ? telefone.trim() : null` |

### 3.2 Seção Independente de Foto de Perfil

| Estado local (`EditarPerfilPage`) | Tipo | Regra de ciclo de vida |
| --- | --- | --- |
| `arquivoSelecionado` | `File \| null` | Preenchido após validação bem-sucedida por `validarArquivoFoto` (`JPEG`, `PNG` ou `WebP`, até `5 MB`). |
| `previewUrl` | `string \| null` | Gerada com `URL.createObjectURL(arquivo)`. **Sempre revogada** com `URL.revokeObjectURL` ao trocar de arquivo, limpar seleção, concluir upload (`fulfilled`) ou desmontar a página. |
| `erroValidacaoFoto` | `string \| null` | Erro local imediato se formato ou tamanho (`> 5 MB`) for inválido; mantém intactos a foto anterior e o formulário de dados. |
| `mensagemSucessoFoto` | `string \| null` | Exibida em português ao concluir `atualizarFotoPerfil.fulfilled`, permanecendo em `/perfil/editar`. |

**Independência garantida**:
- Falha no envio da foto (`erroAtualizacaoFoto` ou `413`/`400`/`0`) **não** limpa `arquivoSelecionado`, `previewUrl` nem `valoresForm`.
- Salvar dados textuais (`atualizarPerfil.fulfilled`) **redireciona** para `/perfil` (`navigate('/perfil', { replace: false })` ou navegação normal).

---

## 4. Funções Utilitárias Puras (`src/utils/perfilUtils.ts`)

### 4.1 `parseIdUsuarioParam(rawId: string | undefined): number | null`

- Aceita apenas string formada exclusivamente por dígitos (`/^\d+$/`) convertida para inteiro seguro positivo (`Number.isSafeInteger(n) && n > 0`).
- Rejeita `undefined`, `""`, `"abc"`, `"0"`, `"-5"`, `"1.5"`, `"1abc"` retornando `null` (sem chamar a API).

### 4.2 `obterIniciaisNome(nome: string): string`

Função isolada para o componente `Avatar` e testes manuais:

1. Normaliza espaços com `nome.trim().replace(/\s+/g, ' ')`.
2. Se vazio, retorna `'?'`.
3. Separa palavras por `' '` e extrai grafemas/caracteres Unicode com `Array.from(palavra)` (para não quebrar em acentos/caracteres fora do ASCII básico).
4. **Uma única palavra**: retorna até 2 primeiras letras em maiúsculas PT-BR (`toLocaleUpperCase('pt-BR')`).
5. **Duas ou mais palavras**: retorna primeira letra da primeira palavra + primeira letra da última palavra em `.toLocaleUpperCase('pt-BR')`.

| Entrada | Saída esperada |
| --- | --- |
| `"Maria Oliveira"` | `"MO"` |
| `"  João   da  Silva "` | `"JS"` |
| `"Ágata"` | `"ÁG"` |
| `"Érico Óliver"` | `"ÉÓ"` |
| `"x"` | `"X"` |
| `"   "` | `"?"` |
