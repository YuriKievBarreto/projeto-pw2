# Pesquisa Técnica e Decisões (Fase 0): RF04 – Busca e Listagem

**Feature**: `003-rf04-busca-listagem` | **Data**: 2026-11-30 | **Spec**: [spec.md](spec.md)

Este documento consolida as decisões técnicas de arquitetura para o **RF04 – Busca e Listagem**, detalhando o reaproveitamento da fundação RF01/RF03, a adoção da URL como fonte única da verdade sem Redux, a mitigação dos 5 riscos técnicos identificados e o isolamento das 5 pendências contratuais a validar contra a API local (`http://localhost:8080`).

---

## 1. Reaproveitamento da Fundação RF01 e RF03

- **Decisão**: Reaproveitar integralmente os módulos existentes do RF01 e do RF03 sem recriar infraestrutura, aplicando apenas integrações pontuais:
  1. **`src/services/api/apiClient.ts`**: reutilizar autenticação JWT (`autenticado: true`), suporte nativo a `signal?: AbortSignal`, tratamento de `401` em uso ativo via `onSessaoExpirada` e normalização de erros (`normalizarErroApi`). *Ponto de atenção*: no `catch` do `fetch`, `AbortError` atualmente é convertido em `ApiError` com `status: 0`; portanto o hook `useBuscaAnuncios` (e/ou verificação explícita de `signal?.aborted`) deve ignorar rejeições decorrentes de cancelamento ativo para não exibir erro espúrio na UI.
  2. **`src/services/api/categoriasService.ts` e `src/hooks/useCategorias.ts`**: reutilizar integralmente sem alterações para carregar a lista dinâmica de categorias (`GET /categorias`), fora do Redux e com `AbortController`, `carregando`, `erro` e `recarregar`.
  3. **`src/services/api/anunciosService.ts` e `src/types/anuncio.ts`**: estender os arquivos existentes do RF03 adicionando a operação `buscarAnuncios`, funções adaptadoras isoladas e os novos tipos de busca/resumo (`AnuncianteResumo`, `AnuncioResumo`, `PaginaAnuncioResumo`, `OrdemBusca`, `DirecaoBusca`, `TamanhoPagina`, `BuscaAnunciosParams`).
  4. **`src/utils/anuncioValidators.ts`**: reutilizar `formatarPrecoBRL` (`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`) e `parsePrecoReais` (aceita inteiros ou decimais com vírgula ou ponto).
  5. **`src/store/`**: **não modificar nem adicionar slice**. `authSlice` e `anunciosSlice` permanecem intocados.
  6. **`src/routes/ProtectedStudentRoute.tsx` e `src/routes/AppRouter.tsx`**: manter `/` redirecionando para `/vendas` (`<Navigate to="/vendas" replace />`) e as rotas `/vendas` e `/doacoes` sob `ProtectedStudentRoute` + `StudentShell` (que já preserva `${location.pathname}${location.search}` no redirecionamento para `/login`). Substituir `<VendasPlaceholderPage />` e `<EmConstrucaoPage titulo="Doações" />` por `<VendasPage />` e `<DoacoesPage />`, removendo o arquivo provisório `src/pages/vendas/VendasPlaceholderPage.tsx`.
  7. **`src/components/layout/StudentShell.tsx` e `StudentShell.module.css`**: já possuem os links `Vendas` (`/vendas`), `Doações` (`/doacoes`), `Novo anúncio` (`/anuncios/novo`) e `Perfil` (`/perfil`). Ajustar para usar `NavLink` do `react-router-dom` com destaque visual de rota ativa (`aria-current="page"`), oferecendo alternância imediata entre Vendas, Doações e Novo anúncio **sem duplicar** o botão `"Novo anúncio"` no cabeçalho das páginas de listagem.
  8. **`src/components/ui/`**: reutilizar `Button`, `TextField`, `SelectField` (acrescentando prop opcional retrocompatível `includeEmptyOption?: boolean`, padrão `true`, para seletores sem opção vazia como `ordem`, `direcao` e `tamanho`), `AlertMessage`, `LoadingSpinner` e `StatusBadge`.
- **Justificativa**: Evita duplicação de tipos, serviços e lógica de sessão; mantém a base de código enxuta e alinhada às convenções de RF01 e RF03; garante retorno fiel à busca com query string após login expirado.
- **Alternativas consideradas**:
  - Criar um `buscaService.ts` separado de `anunciosService.ts`: rejeitado porque todos os endpoints de `/anuncios` já vivem em `anunciosService.ts` e compartilham normalização e domínio.
  - Duplicar botões `"Novo anúncio"` e alternadores no cabeçalho da listagem além do `StudentShell`: rejeitado por redundância visual com a barra superior de navegação já existente no `StudentShell`.

---

## 2. Estado sem Redux: URL (`useSearchParams`) como Fonte da Verdade

- **Decisão**:
  - **Proibido usar Redux no RF04** (conforme `docs/etapa-1.md` e Constituição Princípio III).
  - A query string da URL (`useSearchParams` do `react-router-dom`) é a **única fonte da verdade** dos 7 critérios: `categoria`, `precoMin`, `precoMax`, `ordem` (`data` ou `preco`), `direcao` (`asc` ou `desc`), `pagina` (inteiro `>= 1`, padrão `1`) e `tamanho` (`5`, `10`, `25` ou `50`, padrão `10`).
  - Os resultados da página atual (`PaginaAnuncioResumo | null`), flags de carregamento e erro ficam exclusivamente em estado local via hook `src/hooks/useBuscaAnuncios.ts` dentro da página de listagem.
  - Apenas os inputs editáveis de faixa de preço (`precoMinInput`, `precoMaxInput`) mantêm rascunho em estado local da página/barra de filtros, sincronizado sempre que a URL mudar, aplicando na URL somente ao clicar em `"Aplicar"` ou pressionar `Enter`.
  - `categoria`, `ordem`, `direcao` e `tamanho` atualizam a URL imediatamente ao serem alterados.
  - Qualquer alteração de filtro (`categoria`, faixa de preço, `"Limpar filtros"`), ordenação (`ordem`, `direcao`) ou quantidade (`tamanho`) redefine `pagina` para `1`.
  - A ação `"Limpar filtros"` remove `categoria`, `precoMin` e `precoMax` e redefine `pagina` para `1`, preservando `ordem`, `direcao` e `tamanho`.
  - Normalizações automáticas de URL inválida (parâmetros fora do domínio, negativos, não numéricos, `precoMin`/`precoMax`/`ordem=preco` em `/doacoes`, ou página acima do `totalPaginas`) usam `setSearchParams(..., { replace: true })` para substituir a entrada inválida sem poluir o histórico; interações intencionais do usuário usam navegação padrão (`push`) para preservar voltar/avançar do navegador.
  - Faixa de preço invertida (`precoMin > precoMax`): não dispara requisição com intervalo invertido nem descarta os valores digitados; exibe `AlertMessage` (`variant="warning"`) em português orientando a correção.
  - Categoria inexistente na URL (`categoria=<slug>`): só exibir `AlertMessage` (`variant="warning"`) após `useCategorias()` concluir com sucesso (`!carregando && erro === null`). Se `useCategorias()` falhar, não exibir aviso de categoria inexistente e manter a busca de anúncios operando normalmente com o parâmetro `categoria` presente na URL.
  - Entrada e exibição de preço: aceitar vírgula ou ponto na digitação (`parsePrecoReais`), gravar número limpo com ponto na URL (ex.: `10`, `10.5`) e formatar itens à venda com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` (`R$ 0,00`), omitindo preço em doações.
- **Justificativa**: Garante compartilhamento, recarregamento e histórico do navegador consistentes sem estado duplicado entre Redux e URL; evita disparos excessivos à API enquanto o estudante digita o intervalo de preço; impede falsos negativos quando o endpoint de categorias falha temporariamente.
- **Alternativas consideradas**:
  - Guardar filtros e página no Redux sincronizando com a URL: rejeitado explicitamente por `docs/etapa-1.md` e pela Constituição.
  - Aplicar filtro de preço a cada tecla com debounce: rejeitado pela decisão do `/speckit-clarify` (aplicação via `"Aplicar"` ou `Enter`).

---

## 3. Mitigação dos 5 Riscos Técnicos

1. **Risco 1 – Respostas fora de ordem (race conditions)**:
   - **Decisão**: Combinar `AbortController` no `useEffect` de `useBuscaAnuncios` (passando `signal` para `buscarAnuncios` → `apiClient.request` → `fetch`) com contador monotônico (`requestIdRef`). Respostas ou rejeições cujo `requestId` não coincida com `requestIdRef.current`, ou cujo `controller.signal.aborted` seja verdadeiro, são descartadas silenciosamente.
   - **Justificativa**: Mesmo se o `fetch` resolver antes do abortamento surtir efeito ou se navegadores tratarem abort de forma assíncrona, apenas a requisição mais recente pode atualizar o estado visível.
   - **Alternativas consideradas**: Usar apenas flag booleana `cancelled`: mantido o `AbortController` + `requestIdRef` porque também cancela o tráfego de rede em voo.

2. **Risco 2 – Página acima do total sem tela vazia intermediária**:
   - **Decisão**: O total de páginas (`totalPaginas`) só é conhecido após o retorno de `GET /anuncios`. Quando a resposta trouxer `totalPaginas > 0 && paginaSolicitada > totalPaginas`, o hook **não** grava os itens vazios no estado exibido; mantém o estado de transição/carregamento e aciona `onAjustarPaginaForaDoLimite(totalPaginas)` usando `setSearchParams(..., { replace: true })` para `pagina = totalPaginas`. Quando `total === 0 && paginaSolicitada > 1`, normaliza para `pagina = 1` com `{ replace: true }` (e só então exibe o estado vazio correspondente), protegendo contra loop caso a API retorne página divergente.
   - **Justificativa**: Evita que o estudante veja rapidamente "Nenhum anúncio encontrado" antes do redirecionamento automático para a última página válida.
   - **Alternativas consideradas**: Renderizar a página vazia com um botão "Ir para última página": rejeitado por pior UX e por contrariar a normalização automática especificada no clarify.

3. **Risco 3 – Feedback enquanto a página seguinte ou novo filtro carrega**:
   - **Decisão**: Separar `carregandoInicial` (quando `resultado === null`) de `atualizando` (quando já existe `resultado` da mesma modalidade em tela). Na carga inicial (ou ao alternar entre `/vendas` e `/doacoes`, quando o resultado anterior deve ser limpo imediatamente), exibir `<LoadingSpinner label="Carregando anúncios..." />`. Ao navegar para outra página ou aplicar filtro mantendo a modalidade, preservar a grade anterior visível com `aria-busy="true"`, opacidade atenuada, faixa discreta `"Atualizando resultados..."` e controles de paginação temporariamente desabilitados até a conclusão.
   - **Justificativa**: Evita salto brusco de layout (layout shift) ao paginar ou reordenar e impede cliques repetidos em paginação lenta, sem jamais misturar itens de `/vendas` em `/doacoes` nem vice-versa.
   - **Alternativas consideradas**: Substituir toda a tela por `LoadingSpinner` em cada troca de página: rejeitado por causar perda de contexto visual e rolagem abrupta para o topo.

4. **Risco 4 – Expiração de 1 hora das URLs assinadas de foto e falhas de carregamento**:
   - **Decisão**: Nunca armazenar `capaUrl` em `localStorage`, `sessionStorage`, query string ou Redux; manter apenas no estado volátil da busca atual em memória. No componente `AnuncioCard`, gerenciar erro de carregamento da imagem (`onError`) e ausência de URL com estado local redefinido sempre que `capaUrl` mudar, exibindo um placeholder visual padronizado (`"Foto indisponível"`) que preserva a proporção do card e não quebra a grade.
   - **Justificativa**: Alinha-se a `docs/backend.md` (URLs assinadas válidas por 1 hora) e garante integridade visual caso a aba permaneça aberta após a expiração do link.
   - **Alternativas consideradas**: Renovar automaticamente toda a página via timer de 55 minutos: rejeitado por complexidade desnecessária na Etapa 1; nova busca/recarregamento já obtém URLs assinadas frescas.

5. **Risco 5 – Resposta `401` tratada pelo `apiClient` do RF01, não como erro de listagem**:
   - **Decisão**: `buscarAnuncios` sempre envia `autenticado: true` (sem `ignorarExpiracaoSessao`). Em `401`, `apiClient` dispara `config.onSessaoExpirada()`, limpando a sessão no `authSlice` e fazendo `ProtectedStudentRoute` redirecionar para `/login` com `state.from = ${pathname}${search}`. Adicionalmente, `useBuscaAnuncios` ignora `erro.status === 401` antes de gravar `erro` no estado local da listagem.
   - **Justificativa**: Impede que um banner `"Credenciais inválidas ou sessão expirada"` pisque dentro da página de listagem durante a desmontagem rumo a `/login`, preservando integralmente a URL da busca para restauração pós-login.
   - **Alternativas consideradas**: Tratar `401` dentro da página de vendas/doações: rejeitado por duplicar a responsabilidade central já implementada em `apiClient.ts` e `ProtectedStudentRoute.tsx`.

---

## 4. Componentes de UI Puros e Storybook

- **Decisão**: Criar apenas **3 novos componentes de UI puros** em `src/components/ui/` com CSS Modules próprios e stories no Storybook, sem chamadas de API, hooks de busca ou dependência obrigatória de rotas:
  1. **`AnuncioCard`**: renderiza um `<article>` com área de imagem (proporção fixa + placeholder em falha/ausência de `capaUrl`), título, preço formatado opcional (`precoFormatado` exibido em vendas e omitido em doações), categoria, `StatusBadge` (estado de conservação), nome do anunciante e data de publicação formatada. **Não possui links nem botões aninhados**; a página envolverá o card inteiro em `<Link to={`/anuncios/${item.id}`}>` para tornar todo o cartão clicável com HTML válido.
  2. **`Pagination`**: barra tradicional de paginação exibindo resumo textual (`Página X de Y — Z resultados`), botões `Anterior`, números de página (com janela compacta/reticências para muitos resultados), `Próxima` e estado `desabilitada` durante atualizações.
  3. **`EmptyState`**: bloco padronizado de estado vazio com título, descrição e ação única opcional (botão/link em callback ou URL configurada pelo chamador), atendendo tanto ao cenário sem filtros (atalho para `/anuncios/novo`) quanto ao cenário com filtros ativos (botão `"Limpar filtros"`).
- **Justificativa**: Mantém a pasta `src/components/ui/` pequena e coesa, 100% reutilizável no Storybook e livre de acoplamento com o backend.
- **Alternativas consideradas**:
  - Colocar `<Link>` dentro de `AnuncioCard`: rejeitado porque exigiria `MemoryRouter` em todas as stories e aumentaria o risco de links aninhados caso a página também envolva o cartão.

---

## 5. Pendências Contratuais a Verificar na API Local

As 5 pendências abaixo **não são presumidas** pelo frontend e devem ser verificadas na implementação contra a API local (`http://localhost:8080`), ficando isoladas nos pontos indicados:

| # | Pendência a verificar na API local | Ponto exato de isolamento no código | Estratégia de adaptação caso divirja |
| --- | --- | --- | --- |
| **1** | Nomes exatos dos query params de `GET /anuncios` (`modalidade`, `categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina`, `tamanho`) | `montarQueryBuscaAnuncios` em `src/services/api/anunciosService.ts` | Mapear entre os nomes canônicos da URL do frontend e os nomes aceitos pela API em uma única função. |
| **2** | Unidade de preço (`reais` decimal vs. `centavos` inteiro) nos filtros `precoMin`/`precoMax` e no campo `preco` dos itens | `converterPrecoParaApi` e `converterPrecoDaApi` em `src/services/api/anunciosService.ts` | Isolar multiplicação/divisão por `100` (ou passagem direta em reais conforme `docs/open-api.json`) apenas no serviço, mantendo o domínio da UI sempre em reais. |
| **3** | Campos exatos retornados em cada item de `itens[]` (`AnuncioResumo`) e metadados da página | `normalizarAnuncioResumo` e `normalizarPaginaAnuncios` em `src/services/api/anunciosService.ts` | Tratar opcionais com segurança (`capaUrl` ausente/nula, `preco` nulo em doações, fallbacks de metadados `pagina`/`tamanho`/`total`/`totalPaginas`). |
| **4** | Reação da API a valores inválidos na query string (erro HTTP `400` vs. correção automática silenciosa) | `parseBuscaUrl` em `src/utils/buscaAnunciosUrl.ts` + tratamento de `totalPaginas`/erro `400` em `src/hooks/useBuscaAnuncios.ts` | Prevenir envio de parâmetros inválidos na origem pela normalização local da URL e, se a API ainda retornar `400` ou página ajustada na resposta, sincronizar via `{ replace: true }` ou exibir `AlertMessage` legível. |
| **5** | Formato real das respostas de erro de `GET /anuncios` (`mensagem`, `campos`, `message`, texto puro) | `normalizarErroApi` em `src/services/api/apiClient.ts` | Já centralizado em `apiClient.ts`, ajustando extração de chaves caso o backend devolva campos adicionais. |
