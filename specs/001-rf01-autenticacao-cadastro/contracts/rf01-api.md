# Contratos de Interface: RF01 – Autenticação e Cadastro

**Feature**: `001-rf01-autenticacao-cadastro` | **Fontes**: `docs/open-api.json`, `docs/backend.md`, `specs/001-rf01-autenticacao-cadastro/spec.md`

---

## 1. Contrato HTTP Consumido (Apenas Endpoints do RF01)

Base URL configurada em variável de ambiente: `VITE_API_URL` (padrão local: `http://localhost:8080`).

### 1.1 `GET /cursos` (Público)
- **Propósito**: Obter a lista oficial de cursos do campus para o formulário de cadastro (`FR-002`).
- **Autenticação**: Nenhuma (`security: []`).
- **Resposta `200 OK`**: `Curso[]` (`Array<{ id: number; nome: string }>`).
- **Chamada pelo frontend**: Hook local `useCursos()` na página `/cadastro` (fora do Redux).

### 1.2 `POST /auth/cadastro` (Público)
- **Propósito**: Cadastrar novo estudante e iniciar sessão imediatamente (`FR-001`, `FR-003` a `FR-006`).
- **Autenticação**: Nenhuma (`security: []`).
- **Corpo (`application/json`)**: `CadastroRequest`:
  ```json
  {
    "nome": "Novo Estudante",
    "email": "novo.estudante@academico.ifpb.edu.br",
    "senha": "senha123",
    "cursoId": 1,
    "telefone": "(83) 99999-0001"
  }
  ```
  *(Nota: `telefone` é opcional e pode ser omitido ou `null`.)*
- **Respostas**:
  - `201 Created`: `SessaoResposta` (`{ token, expiraEm, usuario }`). O estudante já entra logado sem precisar chamar `/auth/login`.
  - `400 Bad Request`: Dados inválidos (**ver Pendência 2 na Seção 2**).
  - `409 Conflict`: E-mail já cadastrado (**ver Pendência 2 na Seção 2**).
- **Chamada pelo frontend**: Thunk `cadastrar` em `authSlice`.

### 1.3 `POST /auth/login` (Público)
- **Propósito**: Autenticar estudante já cadastrado (`FR-007`, `FR-008`).
- **Autenticação**: Nenhuma (`security: []`).
- **Corpo (`application/json`)**: `LoginRequest`:
  ```json
  {
    "email": "estudante@academico.ifpb.edu.br",
    "senha": "senha123"
  }
  ```
- **Respostas**:
  - `200 OK`: `SessaoResposta` (`{ token, expiraEm, usuario }`).
  - `401 Unauthorized`: E-mail ou senha incorretos (**ver Pendência 2 na Seção 2**). Não deve acionar o fluxo de "sessão expirada" porque ainda não há sessão ativa.
- **Chamada pelo frontend**: Thunk `entrar` em `authSlice`.

### 1.4 `GET /usuarios/eu` (Autenticado)
- **Propósito**: Validar o token salvo e restaurar os dados do usuário logado ao recarregar a página (`FR-013`).
- **Autenticação**: Obrigatória via cabeçalho `Authorization: Bearer <token>`.
- **Respostas**:
  - `200 OK`: `UsuarioLogado` (`{ id, nome, email, curso, telefone, fotoUrl, papel }`).
    *(Observação contratual: em `docs/open-api.json`, o schema `UsuarioLogado` aparece listado sob `401` e a chave `200` foi omitida na especificação gerada; validar na implementação com o backend local.)*
  - `401 Unauthorized`: Token ausente, inválido ou expirado. Limpa o token salvo e encerra o estado de restauração sem erro bloqueante em `/login`.
- **Chamada pelo frontend**: Thunk `restaurarSessao` em `authSlice`.

### 1.5 Endpoints Inexistentes / Fora de Escopo na Etapa 1
- **Logout**: Não há endpoint de logout na API; o encerramento ocorre no cliente removendo o token salvo e limpando o estado `auth` (`FR-014`).
- **Login administrativo (`/admin/login`)**: Não há endpoint administrativo na Etapa 1. Conforme `FR-011`, `/admin/login` é apenas uma tela pública reservada informando que o acesso administrativo será entregue na Etapa 2.

---

## 2. Contrato Interno do Cliente de API Único (`src/services/api/apiClient.ts`)

### 2.1 Assinatura e Responsabilidades
```typescript
export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  autenticado?: boolean;
  ignorarExpiracaoSessao?: boolean;
  signal?: AbortSignal;
}

export interface ApiClientConfig {
  baseUrl: string; // import.meta.env.VITE_API_URL || 'http://localhost:8080'
  getToken: () => string | null;
  onSessaoExpirada: () => void;
}
```
- Sempre monta a URL completa a partir de `baseUrl` + caminho relativo (`${baseUrl}${path}`).
- Quando `autenticado` for `true`, lê `getToken()` e envia `Authorization: Bearer ${token}`.
- Serializa objetos JSON automaticamente com `Content-Type: application/json` (mantendo compatibilidade futura para `FormData` sem forçar `Content-Type` quando o `body` for `FormData`, preparando o cliente para o RF02/RF03).
- Se a resposta retornar status `401` em chamada com `autenticado: true` e `ignorarExpiracaoSessao` diferente de `true`, invoca `onSessaoExpirada()` (acionado durante uso ativo, `FR-015`) antes de rejeitar com `ApiError`.

### 2.2 Isolamento das Duas Pendências Contratuais
1. **Pendência 1 — CORS**:
   - Todo acesso HTTP passa por `apiClient` usando exclusivamente `VITE_API_URL`.
   - Se o backend local não liberar CORS para `http://localhost:5173`, habilita-se proxy reverso no servidor de desenvolvimento Vite (`/api` → `http://localhost:8080`) alterando apenas `.env.local` (`VITE_API_URL=/api`), sem modificar `apiClient.ts` ou os serviços/thunks.
2. **Pendência 2 — Formato real de erro (`400`, `401`, `409`)**:
   - Em `docs/open-api.json`, os exemplos de `400`, `401` e `409` repetem `SessaoResposta`/`UsuarioLogado`, enquanto `info.description` especifica `{ "mensagem": "...", "campos": { "campo": "erro" } }`.
   - A função `normalizarErroApi(status: number, body: unknown): ApiError` isola o frontend dessa incerteza:
     1. Tenta extrair `mensagem` (string não vazia) e `campos` (objeto de strings).
     2. Como fallback defensivo (caso o framework do backend devolva outro formato), verifica `message` / `error` / `detail` ou texto bruto não vazio.
     3. Se nada utilizável vier no corpo, aplica mensagem padrão em português por status:
        - `400`: `"Dados inválidos. Verifique os campos informados."`
        - `401`: `"Credenciais inválidas ou sessão expirada."` (no login, a página/thunk apresenta `"E-mail ou senha incorretos."` se não vier mensagem específica)
        - `409`: `"E-mail já cadastrado."`
        - `>= 500`: `"Erro interno no servidor. Tente novamente mais tarde."`
        - Erro de rede (`status === 0`): `"Não foi possível conectar ao servidor. Verifique se a API está em execução e tente novamente."`

---

## 3. Contratos dos Componentes de UI no Storybook (Escopo RF01)

Todos os componentes abaixo vivem em `src/components/ui/`, usam CSS Modules, não possuem acesso à API nem dependência do Redux, e recebem apenas props tipadas:

| Componente | Props Principais | Stories Obrigatórias no Storybook |
| --- | --- | --- |
| `Button` | `children`, `type` (`'button' \| 'submit' \| 'reset'`), `variant` (`'primary' \| 'secondary' \| 'ghost'`), `loading?: boolean`, `disabled?: boolean`, `fullWidth?: boolean`, `onClick?` | `Default`, `Secondary`, `Loading`, `Disabled` |
| `TextField` | `id`, `name`, `label`, `type` (`'text' \| 'email' \| 'password' \| 'tel'`), `value`, `onChange`, `onBlur?`, `placeholder?`, `error?: string`, `helperText?: string`, `required?: boolean`, `autoComplete?`, `disabled?: boolean` | `Default`, `WithError`, `Password`, `Disabled` |
| `SelectField` | `id`, `name`, `label`, `value`, `onChange`, `options: Array<{ value: string; label: string }>`, `placeholder?`, `error?: string`, `loading?: boolean`, `disabled?: boolean`, `required?: boolean` | `Default`, `Loading`, `EmptyOptions`, `WithError` |
| `AlertMessage` | `variant` (`'error' \| 'warning' \| 'info' \| 'success'`), `title?`, `children`, `onRetry?`, `retryLabel?` | `Error`, `ErrorWithRetry`, `Warning`, `Info` |
| `LoadingSpinner` | `label?: string` (padrão `"Carregando..."`), `size?: 'sm' \| 'md' \| 'lg'`, `fullscreen?: boolean` | `Inline`, `Fullscreen` |
