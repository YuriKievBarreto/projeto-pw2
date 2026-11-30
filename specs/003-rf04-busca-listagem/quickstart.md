# Guia de Validação Rápida (Quickstart): RF04 – Busca e Listagem

**Feature**: `003-rf04-busca-listagem` | **Referências**: [plan.md](plan.md), [data-model.md](data-model.md), [contracts/rf04-api.md](contracts/rf04-api.md)

Este roteiro valida o RF04 ponta a ponta contra a API local (`http://localhost:8080`) e no Storybook local após a implementação, sem exigir suíte de testes automatizados (Etapa 2).

---

## 1. Pré-requisitos e Comandos de Verificação

1. **Backend local em execução** em `http://localhost:8080`:
   - Deve conter categorias cadastradas em `GET /categorias` (incluindo, se possível, `eletronicos` para testar o exemplo oficial).
   - Deve conter anúncios `ativos` de `venda` (em páginas suficientes para testar paginação com `tamanho=5` e `tamanho=10`) e de `doacao`, além de pelo menos um anúncio `pausado`, `reservado`, `vendido` ou `concluido` para confirmar filtragem exclusiva de ativos.
2. **Validação estática e builds**:

```powershell
npm run typecheck
npm run build
npm run build-storybook
```

- **Resultado esperado**: os três comandos encerram com código `0` e sem erros de tipo em `strict: true`.

3. **Execução local para inspeção interativa**:

```powershell
npm run dev
npm run storybook
```

---

## 2. Verificação das 5 Pendências Contratuais na API Local

Antes de considerar a integração pronta, confirme contra o backend real (`http://localhost:8080`, com token Bearer obtido via `POST /auth/login`):

1. **Nomes dos parâmetros de `GET /anuncios`**:
   - Teste `GET /anuncios?modalidade=venda&categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=1&tamanho=5`.
   - Se algum nome divergir de [contracts/rf04-api.md](contracts/rf04-api.md#11-get-anuncios-autenticado), ajustar apenas `montarQueryBuscaAnuncios` em `src/services/api/anunciosService.ts`.
2. **Unidade de preço (reais vs. centavos)**:
   - Compare o preço de um item retornado por `GET /anuncios` com o preço conhecido do anúncio e teste `?precoMin=10&precoMax=50` (esperado `R$ 10,00` a `R$ 50,00`).
   - Se o backend esperar ou retornar centavos (`1000` em vez de `10`), ajustar apenas `converterPrecoParaApi` e `converterPrecoDaApi` em `src/services/api/anunciosService.ts`.
3. **Campos de cada item em `itens[]`**:
   - Verifique na resposta JSON se cada elemento de `itens` contém `id`, `titulo`, `modalidade`, `preco`, `estado`, `estadoConservacao`, `categoria { id, nome, slug }`, `capaUrl`, `anunciante { id, nome }` e `publicadoEm`.
   - Qualquer campo opcional ou divergente deve ser adaptado em `normalizarAnuncioResumo`.
4. **Reação da API a valores inválidos na query string**:
   - Verifique se `GET /anuncios?modalidade=venda&pagina=999` devolve `200` com `itens: []` e `totalPaginas` menor, e como a API responde a `tamanho=99` ou `precoMin=-5` (`400` vs. correção automática).
   - Confirme alinhamento com `parseBuscaUrl` e `useBuscaAnuncios`.
5. **Formato real das respostas de erro**:
   - Force uma chamada inválida em `GET /anuncios` e confirme se `{ mensagem, campos }` é extraído corretamente por `normalizarErroApi` em `src/services/api/apiClient.ts`.

---

## 3. Cenários Manuais de Validação Ponta a Ponta

### Cenário 1 – Proteção, redirecionamento de `/` e listagem inicial (P1)
1. Sem sessão ativa, acesse `/vendas?categoria=eletronicos&ordem=preco`.
   - **Esperado**: redireciona para `/login`; após autenticar, retorna exatamente para `/vendas?categoria=eletronicos&ordem=preco`.
2. Autenticado, acesse `/`.
   - **Esperado**: redireciona para `/vendas`; listagem exibe somente anúncios `ativos` da modalidade `venda`, ordenados por data decrescente (`mais recentes`), `tamanho=10`, `pagina=1`.
3. Alterne para **Doações** pelo link no `StudentShell` (`/doacoes`).
   - **Esperado**: os itens anteriores de vendas desaparecem imediatamente durante o carregamento (sem misturar modalidades); após carregar, exibe apenas anúncios `ativos` de `doação`, sem exibição de preço.
4. Confira cada cartão: foto de capa, título, preço `R$ 0,00` (apenas em vendas), categoria, estado de conservação, anunciante e data. Clique em qualquer área do cartão.
   - **Esperado**: navega para `/anuncios/:id`. Clique em **Voltar** no navegador e confirme preservação exata da busca.

### Cenário 2 – Paginação e alteração de tamanho (P1)
1. Em `/vendas`, altere itens por página entre `5`, `10`, `25` e `50` e navegue para a página `2`.
   - **Esperado**: URL atualiza `tamanho` e `pagina`; durante a troca de página, a grade atual permanece visível com feedback de atualização (sem salto para tela em branco) e controles desabilitados até a resposta.

### Cenário 3 – Filtros, ordenação, preço em reais e "Limpar filtros" (P2)
1. Em `/vendas`, selecione uma categoria vinda da API (`GET /categorias`).
   - **Esperado**: aplica na hora, grava `?categoria=<slug>` e redefine `pagina` para `1`.
2. Digite `10,50` em preço mínimo e `50` em preço máximo e clique em **Aplicar** (ou pressione `Enter`).
   - **Esperado**: grava `precoMin=10.5&precoMax=50` na URL (ponto decimal limpo) e redefine `pagina` para `1`.
3. Altere ordenação (`ordem=preco`, `direcao=asc`, depois `desc`).
   - **Esperado**: aplica na hora, grava na URL e volta `pagina` para `1`.
4. Clique em **Limpar filtros**.
   - **Esperado**: limpa `categoria`, `precoMin` e `precoMax` e volta `pagina=1`, **mantendo** ordenação e `tamanho` escolhidos.
5. Em `/doacoes`, confirme que só existem filtro de categoria e ordenação por data (`asc`/`desc`), sem filtro nem ordenação por preço.

### Cenário 4 – Restauração por URL e exemplo oficial do professor (P2)
1. Cole diretamente no navegador:
   `/vendas?categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=2&tamanho=25`
   - **Esperado**: controles de categoria, faixa de preço (`10` e `50`), ordenação por preço crescente, página `2` e `25` itens por página vêm preenchidos e a listagem reflete exatamente a combinação.
2. Recarregue a página (`F5`).
   - **Esperado**: exatamente os mesmos filtros e página são restaurados.
3. Acesse `/vendas?ordem=preco` (sem `direcao`).
   - **Esperado**: aplica direção padrão `asc`. Acesse `/vendas?ordem=data` → direção padrão `desc`.

### Cenário 5 – Normalização de URL inválida, avisos e página acima do total
1. Acesse `/doacoes?precoMin=10&precoMax=50&ordem=preco&tamanho=99&pagina=-3`.
   - **Esperado**: URL é normalizada com `replace` (removendo `precoMin`, `precoMax`, `ordem=preco`, ajustando `tamanho=10` e `pagina=1`) sem poluir o histórico do botão Voltar.
2. Acesse `/vendas?precoMin=100&precoMax=20`.
   - **Esperado**: exibe aviso claro em português sobre faixa de preço invertida sem disparar requisição inválida.
3. Acesse `/vendas?categoria=nao-existe-slug` (com categorias carregando normalmente).
   - **Esperado**: **somente após** `GET /categorias` responder com sucesso, exibe aviso em português informando que a categoria não existe.
4. Acesse `/vendas?pagina=999` (existindo, por exemplo, 2 páginas).
   - **Esperado**: redireciona via `replace` para a última página válida (`pagina=2`) **sem piscar tela de estado vazio intermediária**.

### Cenário 6 – Estados vazios diferenciados, falhas independentes e riscos técnicos
1. **Estado vazio sem filtros** (modalidade sem anúncios ativos): exibe `"Nenhum anúncio publicado nesta modalidade"` com link/atalho para `/anuncios/novo`.
2. **Estado vazio com filtros** (combinação sem resultados): exibe `"Nenhum anúncio encontrado para os filtros aplicados"` com botão `"Limpar filtros"`.
3. **Falha apenas em `GET /categorias`** (simulável bloqueando `/categorias` no DevTools Network):
   - **Esperado**: aviso de erro no filtro com `"Tentar novamente"`, **sem** aviso falso de categoria inexistente e **sem** bloquear listagem, ordenação ou paginação de anúncios.
4. **Falha em `GET /anuncios`** (backend parado ou offline):
   - **Esperado**: mensagem clara em português na área de listagem com botão `"Tentar novamente"`.
5. **Cliques rápidos entre filtros/páginas** (com Network Throttling):
   - **Esperado**: requisições anteriores são canceladas e apenas a resposta mais recente aparece na tela.
6. **Imagem expirada/quebrada**: simule URL de imagem inválida (`capaUrl`) e confirme placeholder `"Foto indisponível"` preservando alinhamento da grade.
7. **Sessão expirada (`401`)**: invalide o token no storage/backend e troque de página na listagem; confirme redirecionamento para `/login` preservando a query string sem exibir banner de erro da listagem.

---

## 4. Verificação no Storybook

1. Acesse `http://localhost:6006` (`npm run storybook`).
2. Confirme a presença e variação de estados dos **3 novos componentes** do RF04 (sem lógica de API):
   - **AnuncioCard**: item de venda com preço `R$ 0,00`, item de doação sem preço, título longo, estado de conservação e placeholder para foto ausente/expirada.
   - **Pagination**: primeira página (`Anterior` desabilitado), página intermediária, última página (`Próxima` desabilitado), muitas páginas com reticências e estado `desabilitada`.
   - **EmptyState**: variação sem filtros (com atalho para `/anuncios/novo`) e variação com filtros aplicados (com botão `"Limpar filtros"`).
3. Verifique que os 9 componentes existentes de RF01 e RF03 (`Button`, `TextField`, `SelectField`, `AlertMessage`, `LoadingSpinner`, `TextAreaField`, `StatusBadge`, `PhotoManager`, `PhotoGallery`) seguem compilando normalmente (`npm run build-storybook`).
