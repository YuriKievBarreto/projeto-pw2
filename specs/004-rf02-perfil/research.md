# Pesquisa Técnica e Decisões Arquiteturais: RF02 – Perfil (Itens 1 a 3)

**Feature**: `004-rf02-perfil` | **Date**: 2026-11-30  
**Fontes**: [spec.md](spec.md), [docs/open-api.json](../../docs/open-api.json), [docs/backend.md](../../docs/backend.md), [docs/api/V1__schema.sql](../../docs/api/V1__schema.sql), [docs/etapa-1.md](../../docs/etapa-1.md), [.specify/memory/constitution.md](../../.specify/memory/constitution.md)

---

## 1. Reaproveitamento da Fundação RF01, RF03 e RF04

**Decision**: Reaproveitar integralmente os módulos existentes do RF01, RF03 e RF04, restringindo alterações em código existente a pontos mínimos e retrocompatíveis.

**Rationale**: Evita duplicação de código, preserva comportamento já validado e mantém a estrutura de pastas pequena e coerente com as entregas anteriores.

**Alternatives considered**: Criar novos clientes/hooks isolados de cursos ou um novo componente duplicado de cartão/paginação foi descartado por violar o princípio de reutilização e gerar divergência visual entre `/vendas`, `/doacoes` e `/perfil`.

### Mapa de Reaproveitamento

| Artefato existente | Uso no RF02 | Necessita ajuste? |
| --- | --- | --- |
| `src/services/api/apiClient.ts` | Cliente HTTP com `Bearer` token, `AbortSignal`, `normalizarErroApi` e `onSessaoExpirada` (`401`) | **Não** |
| `src/routes/ProtectedStudentRoute.tsx` | Garante sessão restaurada antes de renderizar `/perfil`, `/perfil/editar` e `/usuarios/:id`; preserva destino no redirect para `/login` | **Não** |
| `src/routes/AppRouter.tsx` | Substituir apenas os 3 `<EmConstrucaoPage />` de `/perfil`, `/perfil/editar` e `/usuarios/:id` pelas páginas reais | **Pontual** (somente 3 rotas) |
| `src/components/layout/StudentShell.tsx` | Já exibe `<NavLink to="/perfil">Perfil</NavLink>` (ativo também em `/perfil/editar`) e a saudação `Olá, {usuario.nome}` não clicável | **Não** |
| `src/services/api/authService.ts` | Já possui `obterUsuarioAtual()` (`GET /usuarios/eu` com `autenticado: true`) | **Não** (reutilizável ou chamado via `usuariosService`) |
| `src/store/slices/authSlice.ts` | Recebe apenas 2 thunks novos (`atualizarPerfil` e `atualizarFotoPerfil`) para manter `auth.usuario` sincronizado globalmente | **Sim** (estender sem criar slice novo) |
| `src/services/api/cursosService.ts` e `src/hooks/useCursos.ts` | Busca `GET /cursos` em estado local para o `<SelectField>` de curso em `/perfil/editar` | **Não** |
| `src/services/api/anunciosService.ts` | Exporta `normalizarPaginaAnuncios` / `normalizarAnuncioResumo`, reutilizados na resposta paginada de `GET /usuarios/{id}/anuncios` | **Não** (já exportados) |
| `src/utils/anuncioValidators.ts` | Reutiliza `validarArquivoFoto`, `FOTO_ACCEPT_ATTR`, `ANUNCIO_LIMITES.fotoMaxBytes`, `formatarPrecoBRL` e `obterRotuloEstado` | **Não** |
| `src/utils/buscaAnunciosUrl.ts` | Reutiliza `obterRotuloEstadoConservacao` e `formatarDataPublicacaoPTBR` na montagem dos cartões de anúncio | **Não** |
| `src/components/ui/AnuncioCard/` | Exibe os anúncios do estudante reutilizando o mesmo cartão do RF04 | **Pontual** (props opcionais `estadoAnuncioRotulo` e `estadoAnuncioVariant` para o badge de estado no próprio `/perfil`) |
| `src/components/ui/Pagination/` | Paginação tradicional já existente (sem seletor de tamanho interno — alinhada ao tamanho fixo `10` do RF02) | **Não** |
| `src/components/ui/EmptyState/`, `AlertMessage/`, `Button/`, `LoadingSpinner/`, `SelectField/`, `StatusBadge/`, `TextField/` | Estados vazios, erros com `"Tentar novamente"`, carregamento, badges e campos de formulário | **Não** |

### Por que `PhotoManager` (RF03) NÃO é reutilizado para foto de perfil

- **Decision**: Criar o componente puro `ProfilePhotoPicker` em `src/components/ui/ProfilePhotoPicker/` e reutilizar apenas as regras de validação de arquivo (`validarArquivoFoto`, `FOTO_ACCEPT_ATTR`, `ANUNCIO_LIMITES.fotoMaxBytes`) de `src/utils/anuncioValidators.ts`.
- **Rationale**: `src/components/ui/PhotoManager/PhotoManager.tsx` é específico para múltiplas fotos (`multiple`, `1` a `10` fotos, botão `"Definir como capa"`, botão `"Remover"` e contador `x/10 fotos`). O RF02 trata arquivo único de avatar (`JPEG`, `PNG` ou `WebP`, até `5 MB`), com pré-visualização em avatar, botão próprio de envio e sem exclusão isolada de foto na Etapa 1.
- **Alternatives considered**: Parametrizar `PhotoManager` com um modo `"single-avatar"` adicionaria complexidade condicional desnecessária ao componente do RF03 sem ganho visual.

---

## 2. Gestão de Estado (Redux vs. Estado Local)

**Decision**:
- Manter os dados do perfil exibido (`/perfil` e `/usuarios/:id`) e a listagem paginada de anúncios **fora do Redux**, gerenciados em estado local pelo hook `src/hooks/usePerfil.ts`.
- Manter **valores de formulário, erros de validação, pré-visualização da foto e página atual dos anúncios** em estado local das páginas (`MeuPerfilPage`, `UsuarioPerfilPage`, `EditarPerfilPage`).
- **Não criar slice novo** em `src/store/`; adicionar apenas os thunks `atualizarPerfil` (`PUT /usuarios/eu`) e `atualizarFotoPerfil` (`PUT /usuarios/eu/foto`) ao `authSlice.ts` existente, pois atualizar dados ou foto altera o usuário logado global (`auth.usuario`, refletido imediatamente em `StudentShell`).

**Rationale**: Segue literalmente `docs/etapa-1.md` (*"o perfil exibido fica fora do Redux; cada página busca os seus dados e guarda em estado local. Ao salvar os próprios dados ou a foto, o usuário logado em `auth` é atualizado"*) e o Princípio III da Constituição.

**Alternatives considered**: Guardar o perfil visitado no Redux geraria risco de dados obsoletos (`fotoUrl` expirada ou dados antigos ao alternar entre `/usuarios/:id` e `/perfil`); chamar `GET /usuarios/eu` após cada `PUT` geraria requisição redundante já que ambos os `PUT` retornam `UsuarioLogado` no corpo `200`.

### Como os `PUT`s atualizam `auth.usuario` sem busca extra

Conforme `docs/open-api.json`:
- `PUT /usuarios/eu` retorna `200 OK` com schema `UsuarioLogado` (`{ id, nome, email, curso, telefone, fotoUrl, papel }`).
- `PUT /usuarios/eu/foto` está documentado no caminho `/usuarios/eu/foto` retornando schema `UsuarioLogado` (o Swagger do professor colocou o `$ref: "#/components/schemas/UsuarioLogado"` sob `responses`, e cabe confirmar na implementação se `200 OK` devolve o objeto `UsuarioLogado` completo — ver Pendência 3).
- Nos reducers `atualizarPerfil.fulfilled` e `atualizarFotoPerfil.fulfilled` do `authSlice.ts`, `state.usuario` é atualizado diretamente com `action.payload` mesclado defensivamente com `state.usuario` (preservando `id`, `email`, `papel` caso algum campo auxiliar falte no payload da API local), garantindo atualização instantânea de `Olá, {usuario.nome}` no `StudentShell` sem disparar `GET /usuarios/eu`.

---

## 3. Análise e Mitigação dos 9 Riscos Técnicos

| Risco | Estratégia de Mitigação no Plano |
| --- | --- |
| **(1) Respostas fora de ordem ao navegar rápido entre perfis** | `usePerfil` mantém dois `AbortController` independentes (perfil e anúncios) + contadores monotônicos `perfilRequestIdRef` e `anunciosRequestIdRef`. Ao mudar `usuarioId`, `modo` ou `pagina`, aborta a requisição em andamento e descarta respostas/erros obsoletos; ao trocar `usuarioId` ou `modo`, limpa imediatamente `perfil`, `anuncios` e `naoEncontrado` anteriores para não exibir dados de outro estudante. |
| **(2) Redirecionamento do próprio `id` só depois da sessão restaurada** | `ProtectedStudentRoute` já bloqueia rotas filhas enquanto `statusRestauracao === 'loading'`. Em `UsuarioPerfilPage`, a verificação de propriedade e o `<Navigate to="/perfil" replace />` só ocorrem quando `statusRestauracao === 'succeeded' && usuario !== null` e `idNumerico === usuario.id`, com `usePerfil(..., { habilitado: !ehProprioPerfil })` para evitar disparar `GET /usuarios/{id}` antes do redirect. |
| **(3) `/perfil` busca dados novos após redirecionamento ou edição** | `MeuPerfilPage` usa `usePerfil({ modo: 'proprio', usuarioId: usuario?.id ?? null, pagina })`, que sempre dispara `GET /usuarios/eu` e `GET /usuarios/{id}/anuncios` ao montar (ou recarregar), nunca reaproveitando cópia antiga em memória de `auth.usuario` para a visualização da página de perfil nem `fotoUrl` antiga. |
| **(4) Liberação de recurso temporário da pré-visualização** | `EditarPerfilPage` armazena o `ObjectURL` criado via `URL.createObjectURL(arquivo)` em estado e sempre chama `URL.revokeObjectURL` ao substituir o arquivo selecionado, ao concluir o upload com sucesso, ao limpar seleção e no cleanup do `useEffect` de desmontagem. |
| **(5) Falha no envio da foto não apaga pré-visualização nem formulário** | Estado do formulário (`valoresForm`, `errosForm`, `statusAtualizacaoPerfil`, `erroAtualizacaoPerfil`) e estado da foto (`arquivoSelecionado`, `previewFotoUrl`, `erroValidacaoFoto`, `mensagemSucessoFoto`, `statusAtualizacaoFoto`, `erroAtualizacaoFoto`) são completamente independentes. Em `atualizarFotoPerfil.rejected`, `arquivoSelecionado`, `previewFotoUrl` e `valoresForm` permanecem intactos; só há limpeza/revogação da pré-visualização em `atualizarFotoPerfil.fulfilled`. |
| **(6) URLs assinadas expiram em 1 hora e não são guardadas** | Nenhuma `fotoUrl` ou `capaUrl` é gravada em `localStorage`, `sessionStorage` ou query string da URL. O componente `Avatar` reinicia `falhou` via `key={fotoUrl}` e, em caso de `onError`, exibe imediatamente o fallback com iniciais do nome; `AnuncioCard` mantém o fallback `"Foto indisponível"`. |
| **(7) Cálculo das iniciais em função própria e isolada** | Função pura `obterIniciaisNome(nome: string): string` em `src/utils/perfilUtils.ts` utilizando `nome.trim().split(/\s+/)` e iteração Unicode (`Array.from`) + `.toLocaleUpperCase('pt-BR')`: retorna `"?"` para vazio, primeiras 1 ou 2 letras para 1 palavra (ex.: `"Ana"` → `"AN"`, `"J"` → `"J"`), e inicial da primeira + última palavra para múltiplas palavras preservando letras acentuadas (ex.: `"  Ágata   da  Silva  "` → `"ÁS"`, `"Érico Óliver"` → `"ÉÓ"`). |
| **(8) Carregamento, lista vazia, "não encontrado" e erro são estados distintos** | `parseIdUsuarioParam` rejeita IDs inválidos (não numéricos ou `<= 0`) definindo `naoEncontrado = true` sem chamar a API; na API, `naoEncontrado` só fica `true` em HTTP `404`. Erros de rede (`status === 0`) ou servidor (`5xx`/outros) mantêm `erroPerfil` / `erroAnuncios` com `"Tentar novamente"`, nunca renderizando `"Estudante não encontrado"` nem `EmptyState`. `EmptyState` só renderiza quando a busca de anúncios termina sem erro e com `itens.length === 0`. |
| **(9) Resposta `401` tratada pelo `apiClient` do RF01** | Todas as chamadas de `usuariosService.ts` usam `autenticado: true` (sem `ignorarExpiracaoSessao`), acionando `config.onSessaoExpirada()` no `apiClient`. Tanto `usePerfil` quanto os thunks em `authSlice` tratam `erro.status === 401` sem exibir alerta enganoso de falha antes do redirecionamento para `/login`. |

---

## 4. Isolamento das 6 Pendências Contratuais (Verificação na API Local)

Nenhuma dessas pendências será presumida na implementação; cada uma possui ponto único de adaptação documentado em [contracts/rf02-api.md](contracts/rf02-api.md):

1. **Corpo de `PUT /usuarios/eu`** (`nome`, `cursoId`, `telefone` com `null` vs `""` para remoção) → isolado em `serializarAtualizacaoPerfil` (`src/services/api/usuariosService.ts`).
2. **Formato multipart, tipos e limite de `PUT /usuarios/eu/foto`** (campo `foto`, `JPEG`/`PNG`/`WebP`, `5 MB`) → isolado em `montarFormDataFotoPerfil` (`usuariosService.ts`) e `validarArquivoFoto` (`anuncioValidators.ts`).
3. **Corpo retornado por `PUT /usuarios/eu` e `PUT /usuarios/eu/foto`** para atualizar `auth.usuario` sem busca extra → isolado em `normalizarUsuarioLogado` (`usuariosService.ts`) e merge defensivo no `authSlice.ts`.
4. **`GET /usuarios/{id}/anuncios`**: paginação real (`pagina`, `tamanho=10`, `{ itens, pagina, tamanho, total, totalPaginas }`), campos de cada item e **garantia no backend de filtrar somente ativos para não donos** → isolado em `listarAnunciosDoUsuario` (`usuariosService.ts`) + `normalizarPaginaAnuncios` (`anunciosService.ts`). **Regra explícita**: não filtrar `estado === 'ativo'` no cliente em `/usuarios/:id`; se a API local vazar itens não ativos para terceiros, registrar como pendência do backend.
5. **Resposta para ID inexistente em `GET /usuarios/{id}` e `GET /usuarios/{id}/anuncios`** (`404` vs outro status) → isolado no tratamento `erro.status === 404` de `usePerfil.ts`.
6. **Formato real das respostas de erro (`400`, `404`, `413`, `500`)** desses endpoints (`mensagem`, `campos`) → já isolado em `normalizarErroApi` (`src/services/api/apiClient.ts`).
