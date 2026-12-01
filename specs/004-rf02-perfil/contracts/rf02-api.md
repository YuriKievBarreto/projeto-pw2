# Contratos de Interface e Serviços: RF02 – Perfil (Itens 1 a 3)

**Feature**: `004-rf02-perfil` | **Date**: 2026-11-30  
**Fonte oficial**: [docs/open-api.json](../../docs/open-api.json), [docs/backend.md](../../docs/backend.md)

---

## 1. Contratos HTTP da API (Estritamente conforme `docs/open-api.json`)

Nenhuma rota, método, campo ou enum fora destes 6 endpoints será utilizado no RF02:

### 1.1 `GET /usuarios/eu` *(autenticado)*
- **Uso no RF02**: Carregamento fresco dos dados completos do próprio estudante ao abrir `/perfil` e `/perfil/editar` (fornece `email` somente leitura e `fotoUrl` assinada renovada), além da restauração de sessão já existente no RF01.
- **Resposta `200 OK`**: `UsuarioLogado` (`{ id, nome, email, curso, telefone, fotoUrl, papel }`).
- **`401`**: Tratado pelo `apiClient` (`onSessaoExpirada()`).

### 1.2 `GET /usuarios/{id}` *(autenticado)*
- **Uso no RF02**: Exibir o perfil público de outro estudante em `/usuarios/:id`.
- **Parâmetro de caminho**: `id` (`integer` / `int64` > 0).
- **Resposta `200 OK`**: `Perfil` (`{ id, nome, curso, telefone, fotoUrl }`).
- **Resposta `404`**: Estudante não encontrado (`naoEncontrado = true`).
- **`401`**: Tratado pelo `apiClient`.

### 1.3 `GET /usuarios/{id}/anuncios` *(autenticado)*
- **Uso no RF02**: Listagem paginada de anúncios do estudante em `/perfil` e `/usuarios/:id`, ordenada pelos mais recentes primeiro.
- **Query params enviados pelo RF02**:
  - `pagina`: inteiro a partir de `1` (padrão `1`, controlado localmente sem alterar a URL).
  - `tamanho`: fixo `10` (conforme decisão do clarify — sem seletor de quantidade por página).
- **Resposta `200 OK`**: `PaginaAnuncioResumo` (`{ itens: AnuncioResumo[], pagina, tamanho, total, totalPaginas }`).
  - Em `/perfil`, cada item inclui `estado` (`ativo`, `pausado`, `reservado`, `vendido`, `concluido`), exibido no cartão como badge adicional ao formato do RF04.
  - Em `/usuarios/:id`, a API deve retornar **somente anúncios `ativo`** para quem não é o dono (ver Pendência 4; **não filtrar no cliente**).
- **Resposta `404`**: Estudante não encontrado.

### 1.4 `PUT /usuarios/eu` *(autenticado — `application/json`)*
- **Uso no RF02**: Salvar alterações dos dados do próprio perfil em `/perfil/editar` (via thunk `atualizarPerfil` em `authSlice.ts`).
- **Corpo (`AtualizarUsuarioRequest`)**:
  ```json
  {
    "nome": "Estudante de Exemplo",
    "cursoId": 1,
    "telefone": "(83) 99999-0001"
  }
  ```
  - `email` nunca é enviado (não pode ser alterado).
  - `telefone` vazio na interface é serializado como `null` (ver Pendência 1).
- **Resposta `200 OK`**: `UsuarioLogado` atualizado → atualiza `auth.usuario` no `authSlice` **sem busca extra (`GET /usuarios/eu`)**.
- **Resposta `400`**: Erros de validação exibidos no formulário de `/perfil/editar`.

### 1.5 `PUT /usuarios/eu/foto` *(autenticado — `multipart/form-data`)*
- **Uso no RF02**: Enviar ou substituir foto de perfil em `/perfil/editar` (via thunk `atualizarFotoPerfil` em `authSlice.ts`).
- **Corpo (`multipart/form-data`)**: campo binário obrigatório `foto` (`JPEG`, `PNG` ou `WebP`, até `5 MB`).
- **Resposta `200 OK`**: `UsuarioLogado` atualizado (com nova `fotoUrl` assinada válida por 1 hora) → atualiza `auth.usuario` no `authSlice` **sem busca extra**.
- **Resposta `413` / `400`**: Foto maior que `5 MB` ou formato inválido → exibe erro claro mantendo pré-visualização e formulário intactos.

### 1.6 `GET /cursos` *(público — já usado no RF01)*
- **Uso no RF02**: Preencher dinamicamente as opções de curso em `/perfil/editar` reutilizando `src/services/api/cursosService.ts` e `src/hooks/useCursos.ts`.

---

## 2. Atualização do Usuário Logado no `authSlice` (Sem Busca Extra)

Quando `atualizarPerfil.fulfilled` ou `atualizarFotoPerfil.fulfilled` é disparado:

```ts
// Merge defensivo em authSlice.ts a partir da resposta retornada pelo PUT:
// - Se o backend retornar UsuarioLogado completo, substitui todos os campos incluindo fotoUrl, curso, telefone e nome.
// - Se algum campo imutável (como email ou papel) vier ausente por peculiaridade da API local,
//   preserva o valor existente de state.usuario para não quebrar o StudentShell nem os guardas de rota.
state.usuario = state.usuario
  ? {
      ...state.usuario,
      ...action.payload,
      email: action.payload.email || state.usuario.email,
      papel: action.payload.papel || state.usuario.papel,
    }
  : action.payload;
```

Com isso, o cabeçalho (`Olá, {usuario.nome}` em `StudentShell.tsx`) e qualquer leitor de `state.auth.usuario` são atualizados imediatamente sem uma requisição extra de `GET /usuarios/eu`.

---

## 3. Contrato da Camada de Serviços e Isolamento das 6 Pendências

Novo serviço dedicado: `src/services/api/usuariosService.ts`:

- `buscarMeuPerfil(signal?: AbortSignal): Promise<UsuarioLogado>` (`GET /usuarios/eu`, `autenticado: true`)
- `buscarPerfilPorId(id: number, signal?: AbortSignal): Promise<Perfil>` (`GET /usuarios/{id}`, `autenticado: true`)
- `listarAnunciosDoUsuario(id: number, pagina: number, signal?: AbortSignal): Promise<PaginaAnuncioResumo>` (`GET /usuarios/{id}/anuncios?pagina=${pagina}&tamanho=10`, `autenticado: true`, reusando `normalizarPaginaAnuncios` de `anunciosService.ts`)
- `atualizarMeuPerfil(dados: AtualizarUsuarioRequest): Promise<UsuarioLogado>` (`PUT /usuarios/eu`, `autenticado: true`)
- `atualizarMinhaFoto(arquivo: File): Promise<UsuarioLogado>` (`PUT /usuarios/eu/foto`, `autenticado: true`, `FormData` com campo `foto`)

### Tabela de Isolamento das 6 Pendências Contratuais

| Pendência (para verificar na API local) | Ponto único de adaptação no código | O que confirmar contra `http://localhost:8080` | Ação caso divirja |
| --- | --- | --- | --- |
| **1. Corpo de `PUT /usuarios/eu`** | `serializarAtualizacaoPerfil` (`usuariosService.ts`) + `normalizarAtualizacaoPerfil` (`perfilUtils.ts`) | Aceita `{ nome, cursoId, telefone }`, exige `null` ou `""` para limpar telefone e rejeita `email` | Ajustar apenas `serializarAtualizacaoPerfil` |
| **2. Envio, formatos e tamanho de `PUT /usuarios/eu/foto`** | `montarFormDataFotoPerfil` (`usuariosService.ts`) + `validarArquivoFoto` (`anuncioValidators.ts`) | Nome do campo `foto` no `multipart/form-data`, aceitação de `JPEG`/`PNG`/`WebP` e limite de `5 MB` | Ajustar `montarFormDataFotoPerfil` ou constantes/validador |
| **3. Retorno de cada `PUT`** | `normalizarUsuarioLogado` (`usuariosService.ts`) + `authSlice.ts` | Ambos os `PUT`s devolvem `UsuarioLogado` completo (`200`) com `fotoUrl` atualizada e `curso` aninhado | Adaptar `normalizarUsuarioLogado` sem alterar páginas |
| **4. `GET /usuarios/{id}/anuncios`** | `listarAnunciosDoUsuario` (`usuariosService.ts`) + `normalizarPaginaAnuncios` (`anunciosService.ts`) | É paginado (`pagina`, `tamanho=10`), traz todos os campos de `AnuncioResumo` e **já filtra só `ativos` para não donos** | Se faltar campo/envelope, ajustar normalizador; **se vazar anúncio inativo para terceiros, registrar como pendência do backend (não filtrar no cliente)** |
| **5. Resposta para ID inexistente** | `usePerfil.ts` (checagem `erro.status === 404`) | `GET /usuarios/{id}` e `GET /usuarios/{id}/anuncios` retornam HTTP `404` para ID inexistente | Ajustar mapeamento de status em `usuariosService.ts` / `usePerfil.ts` se necessário |
| **6. Formato real das respostas de erro** | `normalizarErroApi` (`src/services/api/apiClient.ts`) | Payloads de `400`, `404`, `413` e `500` seguem `{ mensagem, campos }` | Ajustar `normalizarErroApi` em ponto único no RF01 |

---

## 4. Contratos de Componentes de UI Puros (Storybook)

Nenhum componente de UI abaixo importa serviços HTTP, Redux ou React Router.

### 4.1 `src/components/ui/Avatar/Avatar.tsx` *(novo — Storybook)*

```ts
export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps {
  nome: string;
  fotoUrl: string | null;
  tamanho?: AvatarSize;
  alt?: string;
}
```
- **Comportamento**: utiliza internamente `obterIniciaisNome(nome)` quando `fotoUrl === null` ou quando a `<img>` dispara `onError` (com `key={fotoUrl}` para restaurar exibição ao trocar de foto).
- **Stories**: com foto válida, sem foto (`fotoUrl={null}` com nome simples, composto e acentuado), foto quebrada (fallback automático para iniciais) e variação de tamanhos.

### 4.2 `src/components/ui/ProfilePhotoPicker/ProfilePhotoPicker.tsx` *(novo — Storybook)*

```ts
export interface ProfilePhotoPickerProps {
  nome: string;
  fotoAtualUrl: string | null;
  previewUrl: string | null;
  nomeArquivo?: string;
  accept?: string;
  erro?: string | null;
  sucesso?: string | null;
  enviando?: boolean;
  desabilitado?: boolean;
  onSelecionarArquivo: (arquivo: File) => void;
  onEnviar: () => void;
  onLimparSelecao?: () => void;
}
```
- **Comportamento**: renderiza o `Avatar` exibindo `previewUrl ?? fotoAtualUrl`, botão/input acessível para escolher arquivo único (`accept="image/jpeg,image/png,image/webp"`), indicação do arquivo selecionado, botão próprio `"Enviar foto"` / `"Salvar foto"` (desabilitado sem seleção ou durante `enviando`), ação opcional de cancelar seleção, e feedback inline de `erro` / `sucesso`.
- **Stories**: sem foto inicial, com foto atual, com pré-visualização selecionada, enviando, sucesso após envio e erro de validação/envio preservando a pré-visualização.

### 4.3 `src/components/ui/AnuncioCard/AnuncioCard.tsx` *(extensão retrocompatível + nova story)*

Acréscimo opcional em `AnuncioCardProps`:

```ts
export interface AnuncioCardProps {
  // ...props existentes mantidas inalteradas...
  estadoAnuncioRotulo?: string;
  estadoAnuncioVariant?: StatusBadgeVariant;
}
```
- Quando `estadoAnuncioRotulo` for informado (apenas no próprio `/perfil`), o cartão exibe um `StatusBadge` adicional indicando o estado do anúncio (`Ativo`, `Pausado`, `Reservado`, `Vendido` ou `Concluído`), mantendo os cartões de `/vendas`, `/doacoes` e `/usuarios/:id` exatamente como já estão no RF04.
- Documentar o novo estado em `AnuncioCard.stories.tsx` (ex.: `AnuncioNoProprioPerfilPausado` / `ComEstadoAnuncio`).
