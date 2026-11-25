# Modelo de Dados e Estado: RF01 – Autenticação e Cadastro

**Feature**: `001-rf01-autenticacao-cadastro` | **Fontes**: `docs/open-api.json`, `docs/api/V1__schema.sql`, `docs/backend.md`, `specs/001-rf01-autenticacao-cadastro/spec.md`

> Nenhum campo, tabela ou enum foi inventado além do que consta nos documentos oficiais da disciplina.

---

## 1. Tipos de Domínio e DTOs da API (RF01)

### `PapelUsuario`
Derivado de `UsuarioLogado.papel` (`docs/open-api.json`) e `usuario.papel` (`docs/api/V1__schema.sql`):
- Valores permitidos: `'estudante' | 'administrador'`
- Na Etapa 1, apenas `'estudante'` realiza cadastro e login.

### `Curso`
Origem: `GET /cursos` (`components.schemas.Curso` em `docs/open-api.json` e tabela `curso` em `docs/api/V1__schema.sql`).
- `id: number` (`int64`, chave primária)
- `nome: string` (`TEXT NOT NULL UNIQUE`)

### `UsuarioLogado`
Origem: `GET /usuarios/eu` e campo `usuario` de `SessaoResposta` (`components.schemas.UsuarioLogado` em `docs/open-api.json` e tabela `usuario` em `docs/api/V1__schema.sql`).
- `id: number` (`int64`)
- `nome: string`
- `email: string` (armazenado como `UNIQUE COLLATE NOCASE` no banco)
- `curso: Curso | null` (no schema SQL, `curso_id` é obrigatório quando `papel = 'estudante'` e pode ser `NULL` apenas quando `papel = 'administrador'`)
- `telefone: string | null`
- `fotoUrl: string | null` (URL assinada válida por 1 hora)
- `papel: PapelUsuario`

### `SessaoResposta`
Origem: `POST /auth/login` (200) e `POST /auth/cadastro` (201) (`components.schemas.SessaoResposta` em `docs/open-api.json`).
- `token: string` (JWT para o header `Authorization: Bearer <token>`)
- `expiraEm: string` (ISO 8601 `date-time` UTC; validade padrão de 24 horas conforme `docs/backend.md`)
- `usuario: UsuarioLogado`

### `CadastroRequest`
Origem: corpo JSON de `POST /auth/cadastro` (`components.schemas.CadastroRequest` em `docs/open-api.json`).
- `nome: string` (obrigatório)
- `email: string` (obrigatório)
- `senha: string` (obrigatória)
- `cursoId: number` (`int64`, obrigatório)
- `telefone?: string | null` (opcional)

### `LoginRequest`
Origem: corpo JSON de `POST /auth/login` (`components.schemas.LoginRequest` em `docs/open-api.json`).
- `email: string` (obrigatório)
- `senha: string` (obrigatória)

### `ApiError` (Modelo Interno Normalizado do Frontend)
Derivado de `info.description` de `docs/open-api.json` (`{ "mensagem": "...", "campos": { "campo": "erro" } }`), com `status` HTTP anexado pelo cliente de API:
- `status: number` (`0` quando erro de rede/conexão/CORS sem resposta HTTP)
- `mensagem: string` (sempre em português)
- `campos?: Record<string, string>` (mensagens específicas por nome de campo, quando enviadas pela API)

---

## 2. Regras de Validação por Campo

Baseadas estritamente em `CadastroRequest`, `LoginRequest` (`docs/open-api.json`), `usuario` (`docs/api/V1__schema.sql`) e nos requisitos `FR-001` a `FR-008` de `spec.md`:

| Fluxo | Campo | Obrigatório | Regras de Validação | Fonte |
| --- | --- | --- | --- | --- |
| Cadastro | `nome` | Sim | Não vazio após `trim()`, `maxLength: 100` | `CadastroRequest`, `FR-004` |
| Cadastro | `email` | Sim | Não vazio, formato de e-mail válido, sufixo `@academico.ifpb.edu.br` sem distinção de maiúsculas/minúsculas (`/(?i).+@academico\.ifpb\.edu\.br/` → em JS `/^[^\s@]+@academico\.ifpb\.edu\.br$/i`) | `CadastroRequest`, `FR-003` |
| Cadastro | `senha` | Sim | Não vazia, entre `6` e `72` caracteres (`minLength: 6`, `maxLength: 72`) | `CadastroRequest`, `FR-004` |
| Cadastro | `cursoId` | Sim | Inteiro positivo selecionado da lista retornada por `GET /cursos` | `CadastroRequest`, `V1__schema.sql`, `FR-002`, `FR-004` |
| Cadastro | `telefone` | Não | Pode ser omitido, `null` ou vazio (`""`); quando preenchido, deve atender `^[0-9()+\-\s]{8,20}$` | `CadastroRequest`, `FR-004` |
| Login | `email` | Sim | Não vazio (`minLength: 1` no envio; validação de preenchimento em tela) | `LoginRequest`, `FR-007` |
| Login | `senha` | Sim | Não vazia (`minLength: 1` no envio; validação de preenchimento em tela) | `LoginRequest`, `FR-007` |

> Nota: Ao enviar `telefone` em branco no cadastro, normalizar no formulário para `null` (ou omitir) após `trim()`, evitando enviar apenas espaços.

---

## 3. Modelo de Estado no Frontend

### 3.1 Estado Global no Redux (`AuthState` em `authSlice`)

```typescript
export type StatusAssincrono = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AuthState {
  usuario: UsuarioLogado | null;
  token: string | null;
  expiraEm: string | null;
  statusRestauracao: StatusAssincrono;
  statusRequisicao: StatusAssincrono;
  erro: ApiError | null;
  avisoSessaoExpirada: string | null;
}
```

- **`statusRestauracao`**:
  - Começa como `'loading'` se houver token salvo no `localStorage` durante a inicialização, ou `'idle'` / `'succeeded'` se não houver token.
  - Enquanto `statusRestauracao === 'loading'`, as guardas de rota exibem apenas o indicador de carregamento global (sem renderizar páginas protegidas e sem redirecionar para `/login`).
- **`statusRequisicao`**:
  - Controla o estado de envio (`'loading'`) durante `POST /auth/login` e `POST /auth/cadastro` para exibir carregamento no botão e bloquear envios duplicados (`FR-009`).
- **`avisoSessaoExpirada`**:
  - Preenchido apenas quando uma chamada autenticada em uso ativo retorna `401` (`FR-015`), sendo exibido como alerta informativo na tela `/login` e limpo após nova autenticação ou ao limpar avisos.

### 3.2 Estado Local nas Páginas (Fora do Redux)

1. **`CadastroPage` (`useCursos` + estado local do formulário)**:
   - Hook local `useCursos()`:
     - `cursos: Curso[]`
     - `carregando: boolean`
     - `erro: string | null`
     - `recarregar: () => void`
   - Estado local de formulário:
     - `valores: { nome: string; email: string; senha: string; cursoId: string; telefone: string }`
     - `errosCampos: Partial<Record<'nome' | 'email' | 'senha' | 'cursoId' | 'telefone', string>>`
2. **`LoginPage` (estado local do formulário)**:
   - Estado local de formulário:
     - `valores: { email: string; senha: string }`
     - `errosCampos: Partial<Record<'email' | 'senha', string>>`

---

## 4. Transições de Estado da Sessão

```text
[Boot da Aplicação]
   ├── Sem token no storage ──────────────────────────► Sem Sessão (statusRestauracao = 'succeeded')
   └── Com token no storage ──► statusRestauracao = 'loading' + GET /usuarios/eu
                                  ├── 200 UsuarioLogado ──► Autenticado (usuario + token)
                                  └── 401 / erro inválido ► Remove token -> Sem Sessão (redirect /login em rota protegida)

[Tela /cadastro (Sem Sessão)]
   └── Submit válido -> POST /auth/cadastro
         ├── 201 SessaoResposta ──► Salva token no storage + Autenticado (usuario + token + expiraEm) -> Redirect /vendas
         └── 400 / 409 ───────────► Mantém Sem Sessão + exibe erro geral e/ou erros por campo

[Tela /login (Sem Sessão)]
   └── Submit válido -> POST /auth/login
         ├── 200 SessaoResposta ──► Salva token no storage + Autenticado -> Redirect destino original ou /vendas
         └── 401 ─────────────────► Mantém Sem Sessão + exibe mensagem clara ("E-mail ou senha incorretos")

[Uso Ativo (Autenticado)]
   ├── Ação "Sair" (logout) ──► Remove token do storage + limpa AuthState -> Redirect /login
   └── Chamada autenticada retorna 401 (FR-015) ──► Remove token do storage + limpa usuario/token + define avisoSessaoExpirada -> Redirect /login preservando rota atual
```
