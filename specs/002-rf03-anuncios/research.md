# Pesquisa Técnica e Decisões (Fase 0): RF03 – Anúncios

**Feature**: `002-rf03-anuncios` | **Data**: 2026-11-29 | **Spec**: [spec.md](spec.md)

Este documento consolida as decisões técnicas de arquitetura para o **RF03 – Anúncios**, avaliando o reaproveitamento da fundação criada no RF01, o desenho do estado global/local, o fluxo de fotos e o isolamento das pendências que dependem de verificação contra a API local na implementação.

---

## 1. Reaproveitamento da Fundação RF01

- **Decisão**: Reaproveitar integralmente a fundação construída no RF01 (`apiClient`, `store`, `authSlice`, `ProtectedStudentRoute`, `StudentShell`, `tokenStorage` e os 5 componentes de UI em `src/components/ui/`), realizando apenas três integrações pontuais:
  1. Adicionar o fallback de status `413` (`'Uma ou mais fotos ultrapassam o limite máximo de 5 MB.'`) em `mensagemPadraoPorStatus` no `src/services/api/apiClient.ts`.
  2. Registrar `anuncios: anunciosReducer` em `src/store/index.ts`.
  3. Substituir as três rotas provisórias (`EmConstrucaoPage`) de `/anuncios/novo`, `/anuncios/:id` e `/anuncios/:id/editar` em `src/routes/AppRouter.tsx` pelas páginas reais do RF03 dentro de `ProtectedStudentRoute` e `StudentShell`.
- **Justificativa**: Evita duplicação de código, preserva a proteção de rotas já validada no RF01 (redirecionamento para `/login` e preservação do destino em `state.from`) e já aproveita o link `"Novo anúncio"` (`/anuncios/novo`) presente no `StudentShell`. O `apiClient` já suporta `FormData` sem forçar `Content-Type: application/json`, injeção automática de `Authorization: Bearer <token>` e detecção de `401` em uso ativo.
- **Alternativas consideradas**:
  - Criar um cliente HTTP separado para `multipart/form-data`: rejeitado porque `apiClient.ts` já trata `body instanceof FormData` nativamente e separá-lo duplicaria autenticação e tratamento de sessão expirada.
  - Criar um layout separado para páginas de anúncio: rejeitado porque `StudentShell` já fornece a casca autenticada padrão da Etapa 1.

---

## 2. Estado Global (`anunciosSlice`) vs. Estado Local

- **Decisão**:
  - **Redux (`src/store/slices/anunciosSlice.ts`)**: armazenar exclusivamente o anúncio em detalhe (`anuncioAtual`) e os status/erros por operação (`statusBusca`, `erroBusca`, `naoEncontrado`, `statusSalvamento`, `erroSalvamento`, `statusAlteracaoEstado`, `erroAlteracaoEstado`), com os 4 thunks exigidos em `docs/etapa-1.md`: `buscarAnuncio`, `criarAnuncio`, `editarAnuncio` e `alterarEstadoAnuncio`.
  - **Hooks locais (`src/hooks/useCategorias.ts` e `src/hooks/useEstadosConservacao.ts`)**: buscar `GET /categorias` e `GET /estados-conservacao` fora do Redux, seguindo exatamente o padrão de `src/hooks/useCursos.ts` (`AbortController`, `carregando`, `erro`, `recarregar`).
  - **Estado local de página (`AnuncioForm.tsx`)**: manter todos os campos do formulário em edição, erros de validação local e pré-visualização das fotos (`File` + `ObjectURL`) fora do Redux.
- **Justificativa**: Cumpre diretamente `docs/etapa-1.md` (linha **Redux** do RF03) e o Princípio III da constituição. Separar `statusBusca`, `statusSalvamento` e `statusAlteracaoEstado` evita que um erro ao alterar o estado ou salvar edição apague o `anuncioAtual` já exibido na tela, e o flag `naoEncontrado` permite distinguir `404`/ID inválido (tela dedicada `"Anúncio não encontrado"`) de erro de rede/`5xx` (alerta com botão `"Tentar novamente"`). Além disso, `anunciosSlice` limpa seu estado em `extraReducers` quando `sair.fulfilled` ou `sessaoExpiradaEmUsoAtivo` ocorrem.
- **Alternativas consideradas**:
  - Guardar categorias e estados de conservação no Redux: rejeitado porque `docs/etapa-1.md` determina apenas o anúncio em detalhe e o status das requisições no slice `anuncios`, e `useCursos` no RF01 já estabeleceu o padrão de listas auxiliares em hooks locais.
  - Usar um único campo `status` e `erro` para busca, criação/edição e alteração de estado: rejeitado porque impediria distinguir falha de busca inicial (que bloqueia a página) de falha pontual ao mudar o estado (que deve manter o detalhe visível com o estado anterior).

---

## 3. Fluxo de Fotos, Pré-visualização e Expiração de 1 Hora

- **Decisão**:
  - **Envio `multipart/form-data`**: montar `FormData` apenas na camada de serviço (`anunciosService.ts`), nunca dentro de componentes de UI.
  - **Pré-visualização local**: gerar `URL.createObjectURL(file)` ao adicionar novas imagens em estado local na página de formulário, revogando cada URL com `URL.revokeObjectURL` ao remover a foto ou desmontar o componente (`useEffect` de cleanup) para evitar vazamento de memória.
  - **Não-persistência de URLs assinadas**: `docs/backend.md` e `docs/open-api.json` especificam que URLs de fotos retornadas pela API expiram em **1 hora**. O frontend nunca persiste essas URLs em `localStorage`, `sessionStorage` ou URL da rota; o detalhe e a edição sempre exibem as URLs vindas da resposta mais recente da API em memória.
  - **Recuperação de imagem expirada ou falha de carga**: tanto `PhotoGallery` (detalhe) quanto `PhotoManager` (edição) tratam o evento de erro de carregamento (`onError`) da imagem exibindo um fallback visual legível em português (e, na página de detalhe, oferecendo ação para recarregar os dados do anúncio via `buscarAnuncio` e obter novas URLs assinadas).
- **Justificativa**: Atende ao requisito de pré-visualização imediata sem persistir arquivos ou URLs temporárias e evita imagens quebradas quando uma aba fica aberta por mais de 1 hora.
- **Alternativas consideradas**:
  - Converter imagens novas para Base64 (`FileReader.readAsDataURL`) para pré-visualização: rejeitado por consumir significativamente mais memória para até 10 fotos de até 5 MB cada; `URL.createObjectURL` é síncrono para leitura de referência e eficiente com revogação explícita.
  - Renovação automática em segundo plano com timer de 1 hora: rejeitado por adicionar complexidade desnecessária na Etapa 1; o tratamento reativo via `onError` + botão de recarregar cobre o caso de borda sem polling.

---

## 4. Separação de Componentes de UI (Storybook) vs. Páginas

- **Decisão**: Criar apenas **4 novos componentes de UI puros** em `src/components/ui/` documentados no Storybook (além dos 5 já existentes no RF01):
  1. `TextAreaField`: campo multilinha padronizado com suporte a `label`, `required`, `maxLength`, contador de caracteres opcional, `error` e `helperText`, espelhando a acessibilidade de `TextField`.
  2. `StatusBadge`: badge semântica para exibir o estado (`Ativo`, `Pausado`, `Reservado`, `Vendido`, `Concluído`) e a modalidade (`Venda`, `Doação`) com contraste acessível.
  3. `PhotoManager`: componente de UI puro para seleção, pré-visualização, remoção individual e escolha da foto de capa (1 a 10 fotos, sem reordenação manual), recebendo itens e callbacks por props, sem lógica de API, Redux ou validação de rede.
  4. `PhotoGallery`: componente de UI puro para exibição da galeria do detalhe (imagem principal, destaque/início na capa, navegação por miniaturas e botões anterior/próximo, fallback para erro de carregamento de imagem).
- **Justificativa**: Mantém a pasta `src/components/ui/` pequena, coesa e coerente com o RF01, reutilizando integralmente `Button`, `TextField`, `SelectField`, `AlertMessage` e `LoadingSpinner`. As páginas `/anuncios/novo`, `/anuncios/:id` e `/anuncios/:id/editar` orquestram os thunks, hooks e validadores, mantendo os componentes de UI 100% livres de lógica de API.
- **Alternativas consideradas**:
  - Criar componentes específicos de domínio dentro de `src/components/ui/` (ex.: `AnuncioDetalheCard` ou `EstadoSelector` acoplados ao Redux): rejeitado porque violaria os Padrões de Qualidade da constituição ("componentes de UI livres de lógica de acesso à API" e reutilizáveis no Storybook).
  - Usar `TextField` para descrição ou `input` nativo sem componente no formulário de fotos: rejeitado porque descrição até 2.000 caracteres exige campo multilinha acessível e o gerenciamento de fotos possui pré-visualização, remoção e marcação de capa que merecem documentação isolada no Storybook.

---

## 5. Decisões de Roteamento, Erros e Clarify

- **Decisão**:
  - **Autorização de edição (`/anuncios/:id/editar`)**: ao carregar o anúncio, comparar o identificador do anunciante com `auth.usuario.id`. Caso não seja o dono (ou a API retorne `403` no `PUT`), não exibir o formulário e apresentar tela/cartão claro de acesso negado em português com link para `/anuncios/:id`.
  - **Diferenciação `404` vs. erro de rede/servidor**:
    - ID sintaticamente inválido na rota (ex.: não é inteiro positivo) ou resposta HTTP `404` em `GET /anuncios/{id}` marca `naoEncontrado = true` no `anunciosSlice` e renderiza a tela dedicada `"Anúncio não encontrado"` com links para `/vendas` e `/doacoes` (não exibe mensagem genérica de erro com retry).
    - Erro de rede (`status === 0`) ou erro `5xx` (`status >= 500`) mantém `naoEncontrado = false`, grava `erroBusca` e exibe `AlertMessage` com opção `"Tentar novamente"`.
  - **Botões da Etapa 1 no detalhe**: `"Tenho interesse"` e `"Negociar"` são renderizados desabilitados (com indicação de disponibilidade em etapa futura) apenas quando `ehDono === false`; para o próprio anunciante ficam ocultos.
  - **Anúncio não ativo visto por outro estudante**: exibido normalmente no detalhe com `StatusBadge` e `AlertMessage` (`variant="warning"`) indicando que o anúncio encontra-se pausado, reservado, vendido ou concluído e não está disponível no momento.
  - **Estados e modalidade**: alteração de estado livre entre os 4 estados da modalidade (`venda`: `ativo`, `pausado`, `reservado`, `vendido`; `doacao`: `ativo`, `pausado`, `reservado`, `concluido`); modalidade exibida somente leitura na edição.

---

## 6. Pendências Contratuais a Verificar na API Local e Estratégia de Isolamento

As 5 pendências abaixo **não devem ser presumidas** como garantidas pelo contrato estático (`docs/open-api.json`) e devem ser validadas contra a API local em execução (`http://localhost:8080`) durante a implementação, permanecendo isoladas na camada de serviços (`src/services/api/`) e no cliente de API (`src/services/api/apiClient.ts`):

| # | Pendência | O que observar em `docs/open-api.json` / `docs/backend.md` | Onde fica isolada no código | Como validar contra a API local |
| --- | --- | --- | --- | --- |
| **1** | **Formato exato do corpo multipart do `POST` e do `PUT`** | O OpenAPI descreve `multipart/form-data` com campos planos (`titulo`, `descricao`, `modalidade`, `preco`, `estadoConservacao`, `categoriaId`, `localEntrega`, `fotos`, `capaIndice`, `fotosMantidas`, `capaId`), mas servidores Spring/multipart podem esperar `preco` com ponto decimal (`.` vs `,`), repetição de chaves (`fotos` / `fotosMantidas`) sem `[]`, e omissão de campos vazios (`preco` em doação, `capaId`/`capaIndice` quando nulos). | `montarFormDataCriacao` e `montarFormDataEdicao` em `src/services/api/anunciosService.ts` | Enviar `POST /anuncios` (venda com decimais e doação sem preço) e `PUT /anuncios/{id}` via app/DevTools Network e confirmar `201`/`200` e persistência correta dos valores. |
| **2** | **Remoção de fotos existentes e definição da capa na edição** | No `PUT /anuncios/{id}`, `EdicaoAnuncioForm` indica `fotosMantidas` (IDs mantidos na ordem), `fotos` (novas após mantidas), `capaId` e `capaIndice`. Falta confirmar o comportamento real da API quando todas as fotos antigas são removidas (`fotosMantidas` vazio + novas em `fotos`), quando nenhuma nova foto é enviada (`fotos` omitido), e quando se alterna entre `capaId` e `capaIndice`. | `montarFormDataEdicao` e `editarAnuncioApi` em `src/services/api/anunciosService.ts` | Testar na API local: (a) remover foto antiga sem adicionar nova; (b) trocar todas as fotos antigas por novas; (c) definir capa via `capaId` e via `capaIndice`; (d) omitir `capaId`/`capaIndice` após remover a capa antiga. |
| **3** | **Identificador do anunciante no detalhe do anúncio** | O schema `AnuncioDetalhe` inclui `anunciante: Perfil` com `id: integer (int64)`, necessário para a interface saber se `anunciante.id === auth.usuario.id`. Também precisa confirmar se `POST`, `PUT` e `PATCH` retornam `AnuncioDetalhe` completo com `anunciante.id` preenchido (o OpenAPI omite o bloco `200` explícito em `GET`/`PUT`/`PATCH`). | `normalizarAnuncioDetalhe` em `src/services/api/anunciosService.ts` (e checagem defensiva em `ehAnuncianteDono` em `src/utils/anuncioValidators.ts`) | Inspecionar a resposta JSON real de `GET /anuncios/{id}`, `POST /anuncios`, `PUT /anuncios/{id}` e `PATCH /anuncios/{id}/estado`, confirmando presença de `anunciante.id`. |
| **4** | **Formato real das respostas de erro (`400`, `403`, `404`, `413`, `5xx`)** | Em `docs/open-api.json`, os exemplos de erro dos endpoints de anúncios repetem o schema `AnuncioDetalhe`, enquanto `info.description` define `{ "mensagem": "...", "campos": { "campo": "erro" } }`. Também falta confirmar se `413` vem como JSON da API ou resposta HTML/texto do container. | `normalizarErroApi` e `mensagemPadraoPorStatus` em `src/services/api/apiClient.ts` | Provocar `400` (campo inválido), `403` (editar/alterar estado como outro usuário), `404` (ID inexistente) e `413` (arquivo > 5 MB) na API local e validar o mapeamento para `ApiError`. |
| **5** | **Limites reais de fotos e campos de texto na API** | `docs/open-api.json` indica JPEG/PNG/WebP até 5 MB por foto (1 a 10 fotos), `titulo` até 100, `descricao` até 2000 e `localEntrega` até 200 caracteres, com `minLength: 0` no schema gerado (possivelmente `@NotBlank` no Java) e limite total de upload multipart não explicitado no OpenAPI. | Constantes e funções em `src/utils/anuncioValidators.ts` + mapeamento de erros de campo vindo do servidor via `ApiError.campos` | Enviar campos no limite máximo (100/2000/200), strings apenas com espaços, foto > 5 MB, 10 fotos simultâneas e formato não permitido contra a API local. |
