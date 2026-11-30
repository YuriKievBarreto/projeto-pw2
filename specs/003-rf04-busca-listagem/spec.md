# Especificação de Funcionalidade: RF04 – Busca e Listagem

**Feature Branch**: `003-rf04-busca-listagem`  
**Created**: 2026-11-30  
**Status**: Draft  
**Input**: Especificação do requisito RF04 (Busca e listagem) do Marketplace IFPB Cajazeiras para a Etapa 1, cobrindo listagem paginada de vendas e doações, filtros, ordenação e restauração da busca via URL, sem detalhes de tecnologia.

## Clarifications

### Session 2026-11-30

- Q: Como o sistema deve tratar valores inválidos ou fora do intervalo recebidos na URL da busca? → A: Normalizar automaticamente parâmetros inválidos na URL (`pagina` para `1` ou última página válida, `tamanho` para `10`, ignorar preço/`ordem=preco` em `/doacoes` e descartar valores negativos/não numéricos), exibindo aviso claro em português quando a faixa de preço estiver invertida (`precoMin > precoMax`) ou uma categoria da URL não existir.
- Q: Quando os filtros devem ser aplicados, como funciona a limpeza/retorno à página 1 e como o preço em reais é digitado e exibido? → A: Categoria, ordenação, direção e tamanho aplicam imediatamente ao alterar; faixa de preço (`precoMin`/`precoMax`) aplica ao clicar em "Aplicar" (ou pressionar Enter); há botão "Limpar filtros"; qualquer alteração de filtro, ordenação ou tamanho retorna `pagina` para `1`; nos filtros, o preço aceita inteiros ou decimais com vírgula ou ponto (gravando número limpo na URL) e nos itens de venda é exibido em reais no formato `R$ 0,00` (ausente em doações).
- Q: Quais informações cada cartão/item da listagem deve mostrar em `/vendas` e `/doacoes`, e para onde o clique no item deve levar? → A: Exibir foto de capa, título, preço (apenas em vendas), categoria, estado de conservação, nome do anunciante e data de publicação; clicar em qualquer parte do item abre o detalhe do anúncio em `/anuncios/:id`.
- Q: O que as telas `/vendas` e `/doacoes` devem exibir quando a busca não retornar resultados, e como o estudante navega entre `/vendas`, `/doacoes` e `/anuncios/novo`? → A: Estado vazio diferenciado — sem filtros exibe mensagem de ausência de anúncios na modalidade com atalho para `/anuncios/novo`, e com filtros ativos exibe mensagem informando nenhum resultado para os filtros com botão "Limpar filtros"; a navegação ocorre pelo menu principal do topo complementado por alternador rápido entre Vendas e Doações e botão "Novo anúncio" no cabeçalho das telas de listagem.
- Q: Como devem se comportar os estados de carregamento e de erro da listagem de anúncios e da lista dinâmica de categorias em `/vendas` e `/doacoes`? → A: A listagem exibe indicador de carregamento durante a busca e, em caso de erro, mensagem clara em português com botão "Tentar novamente"; as categorias carregam de forma independente no seletor e, se falharem, exibem aviso de erro no filtro com botão "Tentar novamente" sem bloquear a visualização, ordenação ou paginação da listagem.

## Cenários de Usuário e Testes *(obrigatório)*

### História de Usuário 1 – Listagem Paginada de Vendas e Doações e Abertura do Anúncio (Prioridade: P1)

Como estudante autenticado do Campus Cajazeiras do IFPB, quero visualizar em telas separadas todos os itens ativos à venda e todos os itens ativos em doação com paginação tradicional, para descobrir o que a comunidade acadêmica está ofertando e abrir o anúncio que me interessar.

**Por que esta prioridade**: Sem a listagem inicial paginada de vendas e doações e o acesso aos anúncios listados, os estudantes não conseguem encontrar os itens publicados na plataforma.

**Teste Independente**: Pode ser testada isoladamente acessando `/`, `/vendas` e `/doacoes` com sessão de estudante ativa, confirmando o redirecionamento de `/` para `/vendas`, a exibição exclusiva de anúncios `ativos` da respectiva modalidade ordenados pelos mais recentes primeiro, a navegação entre páginas, a troca do tamanho de página (`5`, `10`, `25`, `50`) e a abertura de um item da lista.

**Cenários de Aceite**:

1. **Dado** que sou um estudante autenticado e acesso a rota raiz `/`, **Quando** o sistema resolve o endereço, **Então** sou redirecionado automaticamente para `/vendas`.
2. **Dado** que acesso `/vendas` ou `/doacoes` sem parâmetros de busca, **Quando** a listagem conclui o carregamento, **Então** `/vendas` exibe apenas anúncios **ativos** da modalidade `venda` e `/doacoes` exibe apenas anúncios **ativos** da modalidade `doação` (anúncios `pausados`, `reservados`, `vendidos` ou `concluídos` nunca aparecem), ordenados pelos mais recentes primeiro (data de publicação decrescente), com tamanho padrão de `10` itens por página na página `1`.
3. **Dado** que existem anúncios ativos na modalidade consultada, **Quando** observo cada item listado, **Então** cada cartão exibe foto de capa, título, preço em reais (apenas em vendas; oculto em doações), categoria, estado de conservação, nome do anunciante e data de publicação, e clicar em qualquer parte do item me leva para a página de detalhe `/anuncios/:id`.
4. **Dado** que existem múltiplas páginas de resultados em `/vendas` ou `/doacoes`, **Quando** utilizo os controles de paginação tradicional (avançar, voltar ou escolher página) ou altero a quantidade de itens por página entre `5`, `10`, `25` ou `50`, **Então** o sistema atualiza a listagem exibindo a página e a quantidade selecionadas junto aos totais de páginas e resultados.
5. **Dado** que navego entre as seções do marketplace, **Quando** desejo alternar entre `/vendas`, `/doacoes` e a criação de anúncio (`/anuncios/novo`), **Então** disponho tanto dos links no menu principal do topo quanto de um alternador rápido entre Vendas e Doações e um botão de destaque "Novo anúncio" no cabeçalho da própria tela de listagem.
6. **Dado** que a consulta à listagem retorna zero itens em `/vendas` ou `/doacoes`, **Quando** o carregamento termina sem filtros ativos, **Então** o sistema informa que não há anúncios ativos publicados naquela modalidade e oferece atalho para `/anuncios/novo`; **Quando** termina sem resultados com filtros ativos, **Então** informa que nenhum anúncio corresponde aos filtros aplicados e oferece o botão "Limpar filtros".
7. **Dado** que a listagem está carregando ou ocorre falha ao obter os anúncios ou as categorias, **Quando** abro ou atualizo `/vendas` ou `/doacoes`, **Então** a listagem exibe indicador visual de carregamento enquanto busca e, em caso de falha, mensagem clara em português com botão "Tentar novamente"; e a lista de categorias carrega de forma independente no seletor de filtro, exibindo aviso de erro próprio com botão "Tentar novamente" em caso de falha sem impedir a visualização, ordenação ou paginação da listagem.

---

### História de Usuário 2 – Filtros e Ordenação de Anúncios (Prioridade: P2)

Como estudante interessado em comprar ou receber doações, quero filtrar anúncios por categoria (e por faixa de preço em vendas) e ordená-los por data ou preço, para encontrar rapidamente itens que atendam ao meu interesse e orçamento.

**Por que esta prioridade**: Com o crescimento da quantidade de anúncios, filtrar por categoria/preço e ordenar por valor ou data reduz drasticamente o tempo até encontrar um item relevante.

**Teste Independente**: Pode ser testada isoladamente em `/vendas` filtrando por uma categoria vinda dinamicamente do sistema, definindo `precoMin` e `precoMax` e ordenando por preço crescente/decrescente e data crescente/decrescente; e em `/doacoes` filtrando por categoria e ordenando por data crescente/decrescente (confirmando ausência de filtro e ordenação de preço).

**Cenários de Aceite**:

1. **Dado** que acesso `/vendas` ou `/doacoes`, **Quando** o sistema carrega as opções de filtro de categoria, **Então** a lista de categorias exibida é obtida dinamicamente da plataforma (nunca fixa na interface), identificando cada categoria pelo seu identificador amigável (`slug`), com tratamento explícito de carregamento, erro e lista vazia conforme o comportamento definido para carregamento e erros.
2. **Dado** que estou em `/vendas`, **Quando** visualizo os controles de busca, **Então** tenho disponíveis: filtro por categoria, filtro por faixa de preço em reais (preço mínimo e preço máximo) e ordenação por **data de publicação** ou por **preço** em ordem **crescente** ou **decrescente**.
3. **Dado** que estou em `/doacoes`, **Quando** visualizo os controles de busca, **Então** tenho disponíveis apenas o filtro por categoria e a ordenação por **data de publicação** em ordem **crescente** ou **decrescente**, sem filtro de faixa de preço e sem ordenação por preço.
4. **Dado** que altero categoria, ordenação, direção ou quantidade por página em `/vendas` ou `/doacoes`, **Quando** seleciono a nova opção, **Então** a busca é atualizada imediatamente redefinindo `pagina` para `1`; quando preencho `precoMin` e/ou `precoMax` em `/vendas`, a faixa é aplicada ao confirmar em "Aplicar" (ou pressionar Enter), também voltando `pagina` para `1`; e existe uma ação "Limpar filtros" que remove os filtros ativos e retorna à página `1`.
5. **Dado** que estou em `/vendas` utilizando a faixa de preço ou observando os valores nos itens listados, **Quando** digito um preço mínimo/máximo em reais (inteiro ou decimal com vírgula ou ponto, como `10`, `10,50` ou `10.50`), **Então** o sistema aceita o valor e registra o número limpo na URL (`10` ou `10.5`), exibindo nos itens de venda o preço formatado em moeda brasileira (`R$ 10,00`) e não exibindo preço em itens de doação.

---

### História de Usuário 3 – Compartilhamento e Restauração da Busca a partir da URL (Prioridade: P2)

Como estudante, quero que os filtros, a ordenação, a página e a quantidade de itens por página fiquem sempre refletidos no endereço da página, para que eu possa copiar, compartilhar, recarregar ou usar os botões de voltar/avançar do navegador mantendo exatamente a mesma busca.

**Por que esta prioridade**: Permite compartilhar buscas específicas com colegas no campus e garante que atualizar a página ou retornar de um anúncio aberto preserve os filtros aplicados.

**Teste Independente**: Pode ser testada isoladamente abrindo diretamente endereços com parâmetros na query string (como `/vendas?categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=2&tamanho=25`, `/vendas?ordem=preco&direcao=desc` e `/doacoes?ordem=data&direcao=asc`), recarregando a página, abrindo um anúncio e voltando pelo histórico do navegador para verificar a restauração fiel de filtros, ordenação e paginação.

**Cenários de Aceite**:

1. **Dado** que ajusto categoria, faixa de preço (em vendas), ordenação (`ordem`: `data` ou `preco`), sentido (`direcao`: `asc` ou `desc`), página (`pagina`) ou itens por página (`tamanho`: `5`, `10`, `25` ou `50`) em `/vendas` ou `/doacoes`, **Quando** a busca é atualizada, **Então** os respectivos parâmetros são gravados na query string da URL usando exatamente os nomes `categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina` e `tamanho`.
2. **Dado** que abro diretamente ou recarrego um endereço com parâmetros válidos — por exemplo, `/vendas?categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=2&tamanho=25` ou `/doacoes?ordem=data&direcao=asc` —, **Quando** a página carrega, **Então** os controles da tela são preenchidos com os valores da URL e a listagem exibe exatamente os resultados correspondentes àquela combinação.
3. **Dado** que estou em uma busca filtrada e paginada em `/vendas` ou `/doacoes`, **Quando** abro um anúncio listado (`/anuncios/:id`) e depois aciono o botão "Voltar" do navegador (ou navego entre buscas pelo histórico), **Então** retorno à listagem com os mesmos filtros, ordenação, tamanho e página restaurados pela URL.
4. **Dado** que abro uma URL contendo apenas `ordem=preco` sem `direcao`, **Quando** a página interpreta a busca, **Então** aplica automaticamente a direção padrão crescente (`asc`); quando `ordem` está ausente ou é `data` sem `direcao`, aplica direção padrão decrescente (`desc` — mais recentes primeiro).
5. **Dado** que abro uma URL com parâmetros inválidos ou inconsistentes (como `pagina` menor que 1, não numérica ou acima do total de páginas; `tamanho` diferente de `5`, `10`, `25` ou `50`; `precoMin` ou `precoMax` negativos ou não numéricos; faixa invertida com `precoMin` maior que `precoMax`; `categoria` com slug inexistente; ou `precoMin`/`precoMax`/`ordem=preco` na URL de `/doacoes`), **Quando** a tela lê a URL, **Então** o sistema normaliza automaticamente os parâmetros inválidos na URL para seus padrões válidos (`pagina` para `1` ou para a última página existente quando acima do total, `tamanho` para `10`, descartando valores negativos/não numéricos e ignorando parâmetros de preço em `/doacoes`), e exibe aviso claro em português quando a faixa de preço estiver invertida ou a categoria informada na URL não existir.

---

### Casos de Borda

- **Acesso sem autenticação**: Visitante sem sessão ativa que tentar abrir `/`, `/vendas` (com ou sem filtros) ou `/doacoes` (com ou sem filtros) é redirecionado para `/login`, preservando a URL completa com query string para retorno automático após o login (conforme RF01).
- **Mudança no total de páginas ao alterar `tamanho`**: Se o estudante está na página 4 com `tamanho=5` e altera para `tamanho=50`, reduzindo o total de páginas para menos de 4, o retorno à página 1 (ou ajuste válido) evita exibir página vazia indevida.
- **Faixa de preço parcial em `/vendas`**: Deve ser possível filtrar informando apenas `precoMin` (a partir de R$ X) ou apenas `precoMax` (até R$ Y), sem obrigar o preenchimento simultâneo dos dois campos.
- **Parâmetros exclusivos de vendas inseridos manualmente em `/doacoes`**: Caso alguém abra `/doacoes?precoMin=10&precoMax=50&ordem=preco`, `/doacoes` não deve aplicar filtro de preço nem ordenação por preço.
- **Anúncio que deixou de estar ativo**: Se um anúncio foi pausado, reservado, vendido ou concluído, ele não deve ser exibido nas listagens de `/vendas` nem `/doacoes`.
- **Falha temporária na carga de fotos de capa**: Como os endereços das fotos têm validade temporária de 1 hora, caso alguma miniatura falhe ao carregar após muito tempo ocioso na listagem, o cartão do anúncio deve manter o layout íntegro com substituto visual claro sem quebrar o restante da grade.
- **Falha na obtenção de categorias com listagem operacional**: Quando a busca de anúncios funciona mas a carga de categorias falha, a tela deve seguir o comportamento definido na clarificação correspondente sem impedir a visualização dos itens.

## Requisitos *(obrigatório)*

### Requisitos Funcionais

- **FR-001**: O sistema DEVE disponibilizar as rotas protegidas de estudante `/vendas` e `/doacoes`, além da rota `/` que redireciona automaticamente para `/vendas`.
- **FR-002**: A tela `/vendas` DEVE listar exclusivamente anúncios **ativos** da modalidade `venda`, e a tela `/doacoes` DEVE listar exclusivamente anúncios **ativos** da modalidade `doação`.
- **FR-003**: Na ausência do parâmetro `ordem` na URL, tanto `/vendas` quanto `/doacoes` DEVEM exibir os anúncios mais recentes primeiro (ordenação por data de publicação decrescente); quando `ordem=preco` estiver presente sem `direcao` em `/vendas`, o sentido padrão DEVE ser crescente (`asc`), e quando `ordem=data` estiver presente sem `direcao`, o sentido padrão DEVE ser decrescente (`desc`).
- **FR-004**: Ambas as telas DEVEM oferecer paginação tradicional com navegação entre páginas (`pagina` a partir de `1`, padrão `1`), exibição da página atual e totais retornados, e seleção da quantidade de itens por página (`tamanho`) dentre exatamente as opções `5`, `10`, `25` e `50` (padrão `10`).
- **FR-005**: Cada item exibido nas listagens de `/vendas` e `/doacoes` DEVE apresentar foto de capa, título, preço em reais (somente em vendas; oculto em doações), categoria, estado de conservação, nome do anunciante e data de publicação, levando o estudante para `/anuncios/:id` ao clicar em qualquer parte do item.
- **FR-006**: O sistema DEVE obter dinamicamente a lista oficial de categorias da plataforma (com nome e `slug`), sem fixar categorias estaticamente na interface, tratando explicitamente os estados de carregamento, erro e lista vazia.
- **FR-007**: A tela `/vendas` DEVE permitir filtrar por `categoria` (usando o `slug`), filtrar por faixa de preço (`precoMin` e `precoMax` em reais) e ordenar por `data` ou `preco` nas direções `asc` ou `desc`.
- **FR-008**: A tela `/doacoes` DEVE permitir filtrar por `categoria` (usando o `slug`) e ordenar por `data` nas direções `asc` ou `desc`, sem exibir nem aplicar filtro por faixa de preço ou ordenação por preço.
- **FR-009**: Nos filtros de faixa de preço em `/vendas`, o sistema DEVE aceitar valores em reais inteiros ou decimais com vírgula ou ponto (gravando número limpo na URL em `precoMin`/`precoMax`), e nos itens listados em `/vendas` DEVE exibir o preço formatado em moeda brasileira (`R$ 0,00`), sem exibir preço em `/doacoes`.
- **FR-010**: Categoria, ordenação, direção e tamanho de página DEVEM ser aplicados imediatamente ao serem selecionados, enquanto a faixa de preço (`precoMin`/`precoMax`) DEVE ser aplicada ao confirmar na ação "Aplicar" (ou ao pressionar Enter); o sistema DEVE oferecer ação "Limpar filtros" e DEVE redefinir `pagina` para `1` sempre que filtros, ordenação ou tamanho por página forem alterados.
- **FR-011**: O sistema DEVE sincronizar bidirecionalmente todos os critérios ativos da busca com a query string da URL utilizando exatamente os parâmetros `categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina` e `tamanho`, garantindo compartilhamento, recarregamento e restauração pelo histórico do navegador (como `/vendas?categoria=eletronicos&precoMin=10&precoMax=50&ordem=preco&direcao=asc&pagina=2&tamanho=25`).
- **FR-012**: Diante de parâmetros inválidos ou fora do intervalo na URL, o sistema DEVE normalizar automaticamente a URL para valores válidos (`pagina` para `1` quando menor que 1/não numérica ou para a última página válida quando acima do total; `tamanho` para `10` quando fora de `{5, 10, 25, 50}`; descartar `precoMin`/`precoMax` negativos ou não numéricos; ignorar parâmetros de preço e `ordem=preco` em `/doacoes`), e DEVE exibir aviso claro em português quando a faixa de preço estiver invertida (`precoMin > precoMax`) ou o `slug` de `categoria` não corresponder a nenhuma categoria existente.
- **FR-013**: Quando uma consulta retornar zero resultados em `/vendas` ou `/doacoes`, o sistema DEVE diferenciar os dois cenários: sem filtros ativos, informar que ainda não há anúncios ativos na modalidade com atalho para `/anuncios/novo`; com filtros ativos, informar que nenhum anúncio corresponde aos filtros aplicados com botão "Limpar filtros".
- **FR-014**: Para a navegação entre `/vendas`, `/doacoes` e `/anuncios/novo`, o sistema DEVE manter o menu principal do topo e também exibir no cabeçalho das telas de listagem um alternador rápido entre Vendas e Doações e um botão de destaque "Novo anúncio" apontando para `/anuncios/novo`.
- **FR-015**: A listagem de anúncios DEVE exibir indicador visual de carregamento durante cada busca e, em caso de erro, apresentar mensagem clara em português com botão "Tentar novamente"; a lista dinâmica de categorias DEVE carregar de forma independente no seletor de filtro e, caso falhe, apresentar aviso próprio de erro com botão "Tentar novamente" sem bloquear a visualização, ordenação ou paginação dos anúncios.
- **FR-016**: Toda a interface, rótulos de filtros, opções de ordenação, paginação e mensagens de erro ou estado vazio DEVEM estar em português.

### Entidades Principais

- **Resumo de Anúncio**: Representação resumida de um anúncio ativo exibida nas grades/listas de busca. Atributos conceituais: identificador único, título, modalidade (`venda` ou `doação`), preço em reais (positivo em venda; ausente em doação), estado (`ativo`), estado de conservação, categoria (nome e `slug`), imagem de capa, identificação resumida do anunciante (identificador e nome) e data de publicação.
- **Página de Resultados**: Conjunto paginado de resumos de anúncios retornado para uma combinação de critérios. Atributos conceituais: lista de itens da página, número da página atual, tamanho da página (`5`, `10`, `25` ou `50`), total de anúncios encontrados e total de páginas.
- **Categoria**: Classificação temática oficial obtida dinamicamente da plataforma para filtrar anúncios. Atributos conceituais: identificador único, nome de exibição e `slug` textual usado na URL.
- **Critérios de Busca**: Conjunto de parâmetros mantidos na URL para descrever a consulta atual: modalidade da tela (`venda` ou `doação`), `categoria`, `precoMin`, `precoMax` (apenas em vendas), `ordem` (`data` ou `preco`), `direcao` (`asc` ou `desc`), `pagina` e `tamanho`.

## Critérios de Sucesso *(obrigatório)*

### Resultados Mensuráveis

- **SC-001**: 100% dos acessos à rota raiz `/` por estudantes autenticados redirecionam automaticamente para `/vendas`, exibindo exclusivamente anúncios `ativos` de venda ordenados pelos mais recentes primeiro quando não houver ordenação na URL.
- **SC-002**: 100% dos anúncios exibidos em `/vendas` pertencem à modalidade `venda` no estado `ativo`, e 100% dos exibidos em `/doacoes` pertencem à modalidade `doação` no estado `ativo`, sem exibição de itens `pausados`, `reservados`, `vendidos` ou `concluídos`.
- **SC-003**: 100% das buscas compartilhadas ou recarregadas por URL com combinações válidas de `categoria`, `precoMin`, `precoMax`, `ordem`, `direcao`, `pagina` e `tamanho` restauram exatamente os mesmos filtros na interface e os mesmos resultados na listagem.
- **SC-004**: Estudantes conseguem aplicar filtros, trocar a ordenação ou mudar a quantidade de itens por página (`5`, `10`, `25`, `50`) e abrir o anúncio desejado em menos de 30 segundos após entrar na listagem.
- **SC-005**: 100% das opções de categoria apresentadas nos filtros refletem dinamicamente a lista oficial da plataforma, sem categorias fixas divergentes.
- **SC-006**: 100% dos estados de carregamento, erro e ausência de resultados apresentam feedback compreensível em português sem deixar a tela travada ou sem resposta.

## Premissas e Limites de Escopo

- **Funcionalidades fora do escopo do RF04**:
  - **Busca por texto livre**: Não há campo de busca por palavra-chave no contrato nem nos requisitos desta etapa.
  - **RF03 (Criação, detalhe, edição e estado de anúncios)**: O RF04 apenas navega para `/anuncios/:id` (detalhe) e, se aplicável na navegação, para `/anuncios/novo`.
  - **RF02 (Perfil)**: A tela de perfil do estudante e a listagem de anúncios por usuário (`/perfil`, `/usuarios/:id`) pertencem ao RF02.
  - **RF05 (Lista de interesse)**: Favoritar ou salvar anúncios a partir dos cartões da listagem pertence à Etapa 2.
  - **RF06 e RF07 (Administração e chat)**: Moderação/remoção administrativa e negociação por chat pertencem às Etapas 2 e 3.
- **Padrões já definidos na documentação oficial**:
  - Valores aceitos para `tamanho`: `5`, `10`, `25` e `50` (padrão `10`).
  - `pagina` inicia em `1` (padrão `1`).
  - Sem `ordem` na URL, exibe mais recentes primeiro (`ordem=data`, `direcao=desc`); com `ordem=preco` e sem `direcao`, padrão `asc`.
  - Doações nunca possuem filtro de preço nem ordenação por preço.
- **Dependência com RF01**: Visitantes sem sessão que acessarem `/`, `/vendas?...` ou `/doacoes?...` são redirecionados para `/login` com preservação completa do endereço e parâmetros de busca para retorno automático após autenticação.
