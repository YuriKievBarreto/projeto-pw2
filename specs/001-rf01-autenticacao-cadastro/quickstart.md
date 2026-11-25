# Guia de Validação (Quickstart): RF01 – Autenticação e Cadastro

**Feature**: `001-rf01-autenticacao-cadastro` | **Referências**: [spec.md](spec.md), [data-model.md](data-model.md), [contracts/rf01-api.md](contracts/rf01-api.md)

## 1. Pré-requisitos

1. **Node.js** (v20+ / v24.0.2 verificado) e **npm** (v10+ / v11.3.0 verificado).
2. **API do professor** em execução localmente em `http://localhost:8080` com a migração `V1__schema.sql` e a carga inicial de cursos aplicada (conforme `docs/backend.md`).
3. Arquivo `.env.local` criado na raiz do projeto a partir de `.env.example`:
   ```env
   VITE_API_URL=http://localhost:8080
   ```

## 2. Comandos de Execução e Verificação Técnica

Após a implementação das tarefas de fundação e do RF01:

```bash
# Instalar dependências
npm install

# Subir aplicação frontend em desenvolvimento (http://localhost:5173)
npm run dev

# Subir Storybook localmente para validar os componentes de UI do RF01
npm run storybook

# Validar tipagem TypeScript em modo estrito (tsc -b) e build de produção (tsc -b && vite build)
npm run typecheck
npm run build
```

## 3. Verificação Inicial das Pendências (Antes de Concluir o RF01)

### Pendência 1 — Verificar CORS na API Local
1. Com a API rodando em `http://localhost:8080` e o frontend em `http://localhost:5173`, abrir `http://localhost:5173/cadastro`.
2. Abrir DevTools → Network e observar a requisição `GET http://localhost:8080/cursos`.
3. **Esperado se CORS estiver habilitado**: Status `200` com lista JSON de cursos.
4. **Se ocorrer erro de CORS**: Ativar o proxy `/api` → `http://localhost:8080` no `vite.config.ts` e ajustar apenas `.env.local` para `VITE_API_URL=/api`. Confirmar que `GET /api/cursos` retorna `200` sem alterar o código do `apiClient`.

### Pendência 2 — Verificar Formato Real das Respostas de Erro (`400`, `401`, `409`) e `GET /usuarios/eu`
Inspecionar no DevTools Network os corpos JSON reais devolvidos pela API local nos 4 casos abaixo e validar que `normalizarErroApi` ([contracts/rf01-api.md](contracts/rf01-api.md#22-isolamento-das-duas-pendências-contratuais)) extrai corretamente a mensagem e os campos:
1. `POST /auth/cadastro` com senha curta (ex.: `"123"`, bypassando validação client-side via DevTools/curl ou campo limítrofe) → observar resposta `400`.
2. `POST /auth/cadastro` com e-mail já existente → observar resposta `409`.
3. `POST /auth/login` com senha errada → observar resposta `401`.
4. `GET /usuarios/eu` com header `Authorization: Bearer <token>` válido → confirmar status `200` e corpo `UsuarioLogado`.

## 4. Cenários de Validação Ponta a Ponta (HU1–HU5)

### Cenário A — Proteção de Rotas e Redirecionamentos (`HU3`, `FR-010`, `FR-011`)
1. Sem sessão salva (`localStorage` limpo), tentar acessar `/`, `/vendas`, `/doacoes`, `/anuncios/novo`, `/anuncios/1`, `/anuncios/1/editar`, `/perfil`, `/perfil/editar`, `/usuarios/1`.
   - **Esperado**: Todas redirecionam imediatamente para `/login` sem exibir conteúdo restrito e sem cair em "Página não encontrada".
2. Sem sessão, acessar `/admin` e `/admin/relatorios`.
   - **Esperado**: Redirecionam para `/admin/login`, que exibe tela pública reservada informando que a área administrativa estará disponível na Etapa 2.
3. Acessar `/rota-inexistente`.
   - **Esperado**: Exibe a tela "Página não encontrada".

### Cenário B — Lista de Cursos e Validações de Cadastro (`HU1`, `FR-001` a `FR-005`)
1. Abrir `/cadastro` e observar estado de carregamento enquanto `GET /cursos` executa; após concluir, confirmar que o seletor lista apenas cursos vindos da API.
2. Tentar cadastrar com e-mail `@gmail.com` ou `@ifpb.edu.br` (sem `academico.`).
   - **Esperado**: Formulário rejeita com mensagem clara em português exigindo domínio `@academico.ifpb.edu.br`.
3. Testar e-mail com maiúsculas (ex.: `Maria.Silva@ACADEMICO.IFPB.EDU.BR`), telefone vazio e telefone inválido (`"abc"`).
   - **Esperado**: Domínio em maiúsculas é aceito; telefone vazio é aceito; telefone inválido exibe erro específico em português.
4. Simular falha da API (API parada) ao abrir `/cadastro`:
   - **Esperado**: Exibe mensagem clara de erro em português com opção de tentar novamente e impede envio do formulário sem curso.

### Cenário C — Cadastro Bem-Sucedido com Sessão Imediata (`HU1`, `FR-006`, `FR-012`)
1. Em `/cadastro`, preencher nome, e-mail inédito `@academico.ifpb.edu.br`, senha (6+ chars), curso da lista e telefone opcional, e enviar.
2. **Esperado**: Botão mostra estado de carregamento e bloqueia duplo clique; API retorna `201` com `SessaoResposta`; token é salvo em `localStorage`; usuário é redirecionado diretamente para `/vendas` já autenticado (sem passar por `/login`).
3. Tentar cadastrar novamente com o mesmo e-mail:
   - **Esperado**: API retorna `409` e a tela exibe mensagem clara em português informando que o e-mail já está cadastrado.

### Cenário D — Login, Destino Pós-Login e Acesso Autenticado a Rotas Públicas (`HU2`, `FR-007` a `FR-009`, `FR-012`)
1. Estando deslogado, tentar abrir `/anuncios/42` (ou `/vendas?categoria=eletronicos` se disponível).
   - **Esperado**: Redireciona para `/login`.
2. Tentar entrar com senha incorreta.
   - **Esperado**: Permanece em `/login`, mostra erro claro em português informando e-mail ou senha incorretos.
3. Entrar com credenciais válidas do estudante cadastrado no Cenário C.
   - **Esperado**: Redireciona de volta ao endereço originalmente tentado (exibindo a página provisória "em construção" para `/anuncios/42`, ou `/vendas` quando `/login` foi aberto diretamente).
4. Estando autenticado, digitar manualmente `/login` ou `/cadastro` na barra do navegador.
   - **Esperado**: Redireciona automaticamente para `/vendas`.

### Cenário E — Restauração de Sessão ao Recarregar, Expiração e Logout (`HU4`, `HU5`, `FR-013` a `FR-015`)
1. Estando autenticado em `/vendas` (ou outra rota protegida), pressionar `F5` para recarregar a página.
   - **Esperado**: Exibe indicador de carregamento enquanto `GET /usuarios/eu` valida o token (sem flash de tela restrita nem redirecionamento prematuro para `/login`); após `200`, mantém o usuário autenticado na mesma rota.
2. Para testar sessão expirada em uso ativo (`FR-015`), substituir manualmente o valor de `marketplace_ifpb_token` no `localStorage` por um token inválido e acionar uma chamada autenticada (ou recarregar e disparar validação).
   - **Esperado**: Ao receber `401` em uso ativo, a sessão é encerrada, o token é removido do `localStorage`, o usuário é redirecionado para `/login` (preservando a rota atual) com aviso claro de sessão expirada.
3. Estando autenticado, clicar em **Sair** (logout).
   - **Esperado**: Token é removido do `localStorage`, estado `auth` é limpo, usuário é redirecionado para `/login` e ao recarregar ou tentar acessar `/vendas` continua sem acesso.

### Cenário F — Storybook Local (`Princípio II`)
1. Executar `npm run storybook`.
2. **Esperado**: Storybook abre localmente exibindo stories funcionais de `Button`, `TextField`, `SelectField`, `AlertMessage` e `LoadingSpinner` com estados de erro, carregamento e variantes, sem chamadas à API nem dependência de Redux.
