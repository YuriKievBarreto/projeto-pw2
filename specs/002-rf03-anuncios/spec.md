# Especificação de Funcionalidade: RF03 – Anúncios

**Feature Branch**: `002-rf03-anuncios`  
**Created**: 2026-11-29  
**Status**: Draft  
**Input**: Especificação do requisito RF03 (Anúncios) do Marketplace IFPB Cajazeiras para a Etapa 1, cobrindo criação, visualização de detalhe, edição e alteração de estado de anúncios, sem detalhes de tecnologia.

## Clarifications

### Session 2026-11-29

- Q: Quais mudanças de estado o anunciante deve poder fazer no próprio anúncio, especialmente depois de marcá-lo como `Vendido` ou `Concluído`? → A: Permitir alternar livremente entre todos os 4 estados da modalidade (`Ativo`, `Pausado`, `Reservado` e `Vendido`/`Concluído`), inclusive reativando anúncios já finalizados.
- Q: Durante a edição do anúncio (`/anuncios/:id/editar`), o anunciante deve poder alterar a modalidade entre `venda` e `doação`? → A: Não; a modalidade é bloqueada (somente leitura) na edição, mantendo a modalidade escolhida na criação (preço continua obrigatório e editável em vendas e oculto em doações).
- Q: Na edição de fotos do anúncio (`/anuncios/:id/editar`), além de remover fotos atuais, adicionar novas ao final e trocar a foto de capa, o anunciante deve poder reordenar manualmente as fotos? → A: Não oferecer reordenação manual; permitir apenas remover fotos existentes, adicionar novas (exibidas após as mantidas) e escolher a foto de capa.
- Q: Na página de detalhe (`/anuncios/:id`), como devem ser exibidos os botões "Tenho interesse" e "Negociar" nesta etapa e o que outro estudante deve ver ao abrir diretamente um anúncio que não está `ativo`? → A: Os botões "Tenho interesse" e "Negociar" ficam visíveis desabilitados (com indicação de disponibilidade em etapa futura) apenas para outros estudantes e ocultos para o próprio anunciante; quando outro estudante abre um anúncio não ativo, o detalhe é exibido normalmente com aviso/destaque claro do estado atual de indisponibilidade.
- Q: Como a interface deve responder quando um estudante que não é o dono tenta abrir `/anuncios/:id/editar` e quando o anúncio solicitado em `/anuncios/:id` ou `/anuncios/:id/editar` não existe? → A: Estudante que não é o dono em `/anuncios/:id/editar` vê mensagem clara de acesso negado (sem exibir o formulário) com link para voltar a `/anuncios/:id`; anúncio inexistente em `/anuncios/:id` ou `/anuncios/:id/editar` exibe tela dedicada "Anúncio não encontrado" com opção para voltar às listagens (`/vendas` ou `/doacoes`).

## Cenários de Usuário e Testes *(obrigatório)*

### História de Usuário 1 – Criação e Publicação de Novo Anúncio (Prioridade: P1)

Como estudante autenticado do Campus Cajazeiras do IFPB, quero criar e publicar um anúncio de venda ou doação com fotos, descrição, categoria, estado de conservação e local de entrega, para oferecer meus itens à comunidade acadêmica imediatamente após o envio.

**Por que esta prioridade**: Sem a criação de anúncios, o marketplace não possui oferta de itens para venda ou doação, inviabilizando o objetivo central da plataforma.

**Teste Independente**: Pode ser testada isoladamente acessando `/anuncios/novo` com sessão de estudante ativa, carregando categorias e estados de conservação fornecidos dinamicamente pelo sistema, preenchendo um anúncio válido de venda (com preço) e outro de doação (sem preço) com de 1 a 10 fotos, escolhendo a foto de capa e confirmando que o anúncio é publicado imediatamente como `ativo` e direcionado para `/anuncios/:id`.

**Cenários de Aceite**:

1. **Dado** que sou um estudante autenticado na rota `/anuncios/novo`, **Quando** a página é aberta, **Então** o sistema busca dinamicamente as listas oficiais de categorias e de estados de conservação (`Novo`, `Seminovo` e `Usado`), exibindo indicação de carregamento enquanto os valores são obtidos, e disponibiliza os campos: título, descrição, modalidade (`venda` ou `doação`), preço, estado de conservação, categoria, local de entrega e seleção de fotos.
2. **Dado** que estou em `/anuncios/novo` e seleciono a modalidade `venda`, **Quando** visualizo o formulário, **Então** o campo de preço é exibido como obrigatório e aceita apenas valor monetário maior que zero; **Quando** alterno para a modalidade `doação`, **Então** o campo de preço fica oculto e não é exigido nem enviado no anúncio.
3. **Dado** que estou em `/anuncios/novo`, **Quando** adiciono entre 1 e 10 imagens válidas (nos formatos JPEG, PNG ou WebP, com até 5 MB cada), **Então** o sistema exibe a pré-visualização de todas as fotos selecionadas, permite remover individualmente qualquer foto adicionada e permite escolher qual delas será a foto de capa (assumindo a primeira foto como capa por padrão; se a foto marcada como capa for removida, a primeira foto restante passa a ser a capa automaticamente).
4. **Dado** que preenchi todos os campos obrigatórios dentro dos limites válidos (título com até 100 caracteres, descrição com até 2.000 caracteres, modalidade válida, preço maior que zero quando for venda, categoria selecionada, estado de conservação selecionado, local de entrega em texto livre com até 200 caracteres e entre 1 e 10 fotos válidas), **Quando** confirmo a publicação, **Então** o sistema exibe indicação de carregamento impedindo envios duplicados, publica o anúncio imediatamente sem moderação prévia no estado `ativo` e me direciona para a página de detalhe `/anuncios/:id` do anúncio recém-criado.
5. **Dado** que estou em `/anuncios/novo` e tento publicar com algum campo obrigatório ausente, texto acima do limite permitido, preço ausente ou menor ou igual a zero em venda, menos de 1 ou mais de 10 fotos, ou foto em formato inválido ou acima de 5 MB, **Quando** tento enviar o anúncio, **Então** o sistema impede a publicação e exibe mensagens de erro claras em português indicando cada inconsistência, preservando os dados válidos já preenchidos.
6. **Dado** que estou em `/anuncios/novo` e ocorre falha ao carregar as listas de categorias ou estados de conservação, ou alguma lista retorna vazia, **Quando** a tela termina de carregar, **Então** o sistema exibe mensagem clara em português explicando o problema (erro ou indisponibilidade de opções), oferece possibilidade de tentar carregar novamente e impede o envio de anúncio sem as opções válidas.
7. **Dado** que enviei o formulário válido em `/anuncios/novo` e ocorreu falha temporária de comunicação ou rejeição do servidor, **Quando** recebo o erro, **Então** permaneço na tela com mensagem clara em português e com os dados já preenchidos preservados para nova tentativa.

---

### História de Usuário 2 – Visualização do Detalhe do Anúncio (Prioridade: P1)

Como estudante autenticado, quero visualizar todos os detalhes, fotos e informações do anunciante de um item publicado, para avaliar as condições do item, conhecer quem está anunciando e preparar uma futura negociação.

**Por que esta prioridade**: Publicar um anúncio só gera valor quando os demais estudantes (e o próprio anunciante) conseguem abrir a página completa do item com suas fotos, informações e identificação do vendedor ou doador.

**Teste Independente**: Pode ser testada isoladamente acessando `/anuncios/:id` com sessão de estudante ativa, verificando o estado de carregamento e a exibição da galeria de fotos, dos dados completos do anúncio, do link para o perfil do anunciante e dos botões previstos para a etapa.

**Cenários de Aceite**:

1. **Dado** que sou um estudante autenticado e acesso `/anuncios/:id` de um anúncio existente e `ativo`, **Quando** o sistema conclui o carregamento, **Então** visualizo: a galeria com todas as fotos do anúncio na ordem de exibição (iniciando ou destacando a foto de capa e permitindo navegar entre as imagens), título, descrição, modalidade (`venda` ou `doação`), preço em reais (exibido apenas em vendas e oculto em doações), estado de conservação com seu rótulo oficial, categoria, local de entrega, estado atual do anúncio, data de publicação e os dados resumidos do anunciante acompanhados de um link para o perfil do anunciante na rota existente `/usuarios/:id`.
2. **Dado** que estou na página de detalhe `/anuncios/:id` de um anúncio de outro estudante, **Quando** observo as ações de interação do interessado, **Então** os botões "Tenho interesse" e "Negociar" são apresentados visíveis e desabilitados, acompanhados de indicação textual informando que estarão disponíveis em etapas futuras; **Quando** sou o próprio anunciante visualizando meu anúncio, **Então** esses dois botões ficam ocultos.
3. **Dado** que sou o estudante anunciante dono do item visualizando `/anuncios/:id`, **Quando** a página carrega, **Então** além dos dados do anúncio visualizo o acesso para editar o anúncio em `/anuncios/:id/editar` e o controle para alterar o estado do anúncio; **Quando** outro estudante visualiza o mesmo anúncio, **Então** esses controles de edição e alteração de estado não são exibidos.
4. **Dado** que sou um estudante que não é o dono do anúncio e abro diretamente `/anuncios/:id` de um anúncio cujo estado atual não é `ativo` (`pausado`, `reservado`, `vendido` ou `concluído`), **Quando** o detalhe é carregado, **Então** o sistema exibe normalmente as fotos e os dados do anúncio acompanhados de aviso/destaque claro indicando o estado atual e que o item não está disponível no momento.
5. **Dado** que acesso `/anuncios/:id` com um identificador de anúncio que não existe (ou é inválido), **Quando** o sistema verifica o anúncio, **Então** é exibida uma tela dedicada com a mensagem "Anúncio não encontrado" e opção para retornar às listagens (`/vendas` ou `/doacoes`).
6. **Dado** que ocorre uma falha ao carregar os dados de `/anuncios/:id`, **Quando** o carregamento falha, **Então** o sistema exibe indicação clara de erro em português e opção para tentar carregar novamente, sem mostrar conteúdo incompleto.

---

### História de Usuário 3 – Edição de Anúncio pelo Anunciante (Prioridade: P2)

Como estudante anunciante, quero editar os dados e as fotos de um anúncio que publiquei, para corrigir informações, ajustar o preço ou atualizar as imagens conforme a necessidade.

**Por que esta prioridade**: Embora a criação e visualização já viabilizem o fluxo básico, permitir que o anunciante atualize textos, preço e fotos garante a manutenção da qualidade das informações sem precisar criar um novo anúncio do zero.

**Teste Independente**: Pode ser testada isoladamente acessando `/anuncios/:id/editar` autenticado como o anunciante dono, alterando campos textuais/preço, mantendo/removendo/adicionando fotos e trocando a foto de capa, e confirmando que ao salvar o usuário retorna a `/anuncios/:id` com todas as alterações refletidas; e testando também com outro estudante para validar a restrição de autoria.

**Cenários de Aceite**:

1. **Dado** que sou o estudante dono do anúncio e acesso `/anuncios/:id/editar`, **Quando** a página abre, **Então** o sistema exibe indicação de carregamento enquanto obtém os dados atuais do anúncio e as listas dinâmicas de categorias e estados de conservação, e preenche o formulário com título, descrição, modalidade, preço (quando venda), categoria, estado de conservação, local de entrega e fotos atuais do anúncio com indicação de qual é a capa atual.
2. **Dado** que estou editando meu anúncio em `/anuncios/:id/editar`, **Quando** altero título, descrição, preço (em vendas), categoria, estado de conservação ou local de entrega respeitando todas as regras de preenchimento e limites da criação e confirmo o salvamento, **Então** o sistema exibe indicação de carregamento evitando envios duplicados, salva as alterações e me direciona para `/anuncios/:id` exibindo o anúncio atualizado.
3. **Dado** que estou editando meu anúncio em `/anuncios/:id/editar`, **Quando** visualizo o campo de modalidade, **Então** a modalidade (`venda` ou `doação`) é exibida apenas como leitura e não pode ser alterada; em vendas o campo de preço permanece visível, obrigatório e editável, e em doações o campo de preço permanece oculto.
4. **Dado** que estou editando as fotos do meu anúncio em `/anuncios/:id/editar`, **Quando** removo fotos atuais, adiciono novas imagens válidas (JPEG, PNG ou WebP, até 5 MB cada, exibidas após as fotos mantidas e mantendo o total final entre 1 e 10 fotos) ou escolho outra foto (mantida ou recém-adicionada) como capa, **Então** visualizo a pré-atualização do conjunto de fotos sem controles de reordenação manual e, ao salvar, permanecem as fotos mantidas em sua ordem atual seguidas pelas novas fotos adicionadas, com a capa escolhida aplicada (caso a capa anterior tenha sido removida sem escolha explícita de outra, a primeira foto restante assume como capa).
5. **Dado** que tento salvar em `/anuncios/:id/editar` deixando o anúncio com zero fotos ou mais de 10 fotos, com foto acima de 5 MB ou formato não aceito, ou com qualquer campo inválido, **Quando** confirmo o salvamento, **Então** o sistema bloqueia o envio, exibe mensagens de erro claras em português por campo e preserva as alterações em edição.
6. **Dado** que sou um estudante autenticado que **não** é o dono do anúncio e tento acessar `/anuncios/:id/editar`, **Quando** a página é carregada, **Então** o sistema não exibe o formulário de edição, apresenta mensagem clara de acesso negado informando que apenas o anunciante pode editar o anúncio, oferece link para voltar a `/anuncios/:id` e recusa qualquer tentativa de salvamento sem ser o anunciante.
7. **Dado** que acesso `/anuncios/:id/editar` para um anúncio inexistente (ou identificador inválido), **Quando** o sistema verifica o anúncio, **Então** é exibida a tela dedicada com a mensagem "Anúncio não encontrado" e opção para retornar às listagens (`/vendas` ou `/doacoes`).

---

### História de Usuário 4 – Alteração do Estado do Anúncio pelo Anunciante (Prioridade: P2)

Como estudante anunciante, quero alterar o estado do meu anúncio entre as opções da sua modalidade, para informar à comunidade quando o item estiver temporariamente pausado, reservado para alguém, vendido ou com doação concluída.

**Por que esta prioridade**: Permite ao anunciante gerenciar o ciclo de vida do item negociado e evita contatos desnecessários quando o item não está mais disponível para novas propostas.

**Teste Independente**: Pode ser testada isoladamente acessando `/anuncios/:id` como o anunciante de um anúncio de venda e de um anúncio de doação, verificando as opções de estado exibidas para cada modalidade, acionando uma mudança de estado e confirmando que o novo estado é salvo e exibido imediatamente, e validando que outro estudante não tem acesso a essa ação.

**Cenários de Aceite**:

1. **Dado** que sou o anunciante dono visualizando um anúncio da modalidade `venda` em `/anuncios/:id`, **Quando** abro as opções de alteração de estado, **Então** são disponibilizados exclusivamente os estados compatíveis com venda: `Ativo`, `Pausado`, `Reservado` e `Vendido` (nunca `Concluído`).
2. **Dado** que sou o anunciante dono visualizando um anúncio da modalidade `doação` em `/anuncios/:id`, **Quando** abro as opções de alteração de estado, **Então** são disponibilizados exclusivamente os estados compatíveis com doação: `Ativo`, `Pausado`, `Reservado` e `Concluído` (nunca `Vendido`).
3. **Dado** que sou o anunciante dono e seleciono um novo estado válido para o meu anúncio, **Quando** confirmo a alteração, **Então** o sistema indica carregamento durante a operação evitando envios duplicados e, ao concluir, atualiza imediatamente o estado exibido no detalhe do anúncio.
4. **Dado** que ocorre falha ao tentar alterar o estado do anúncio, **Quando** a operação falha, **Então** o estado exibido permanece o anterior e o sistema apresenta mensagem de erro clara em português.
5. **Dado** que o anúncio já está em qualquer um dos estados da sua modalidade (inclusive `Reservado`, `Vendido` ou `Concluído`), **Quando** o anunciante seleciona outro estado válido da mesma modalidade e confirma, **Então** o sistema permite a transição livremente entre todos os 4 estados da modalidade, possibilitando inclusive reativar ou alterar um anúncio previamente marcado como `Vendido` ou `Concluído`.

---

### Casos de Borda

- **Acesso sem autenticação**: Visitante sem sessão ativa que tentar abrir `/anuncios/novo`, `/anuncios/:id` ou `/anuncios/:id/editar` é redirecionado para `/login`, conforme as regras globais de proteção de rotas do sistema.
- **Remoção da foto de capa antes do envio**: Na criação ou edição, se o anunciante remover a imagem atualmente marcada como capa e ainda restar ao menos uma imagem, a primeira imagem restante assume automaticamente o papel de capa sem exigir novo clique obrigatório para não deixar o anúncio sem capa.
- **Quantidade de fotos fora do intervalo permitido**: Tentar concluir criação ou edição com 0 fotos ou mais de 10 fotos (somando fotos mantidas e novas na edição) deve ser impedido antes da conclusão com aviso claro da regra de 1 a 10 fotos.
- **Formato ou tamanho de foto inválido**: Selecionar arquivo que não seja imagem JPEG, PNG ou WebP ou que ultrapasse 5 MB deve gerar mensagem de erro clara indicando o arquivo rejeitado, sem descartar as demais fotos válidas já selecionadas.
- **Alternância de modalidade após preenchimento do preço na criação**: Se o estudante digitar um preço com a modalidade `venda` selecionada e depois trocar para `doação`, o campo de preço é ocultado e o valor anteriormente digitado é descartado ao publicar como doação; caso volte para `venda`, o preço volta a ser obrigatório e validado.
- **Preço zero, negativo ou formato inválido em venda**: Valores menores ou iguais a zero ou inválidos não devem ser aceitos para anúncios de venda.
- **Falha no carregamento de listas auxiliares**: Quando categorias ou estados de conservação falharem ao carregar ou vierem vazios, o formulário informa o problema claramente e oferece nova tentativa sem exibir listas fixas inventadas.
- **Cliques repetidos durante envio**: Durante publicação, salvamento de edição ou alteração de estado, ações repetidas ficam bloqueadas até a conclusão da tentativa atual.
- **Expiração da sessão durante preenchimento ou ação**: Se a sessão de 24 horas expirar enquanto o estudante preenche ou envia um anúncio, aplica-se o encerramento imediato de sessão com redirecionamento para `/login` e aviso claro de sessão expirada.
- **Expiração temporária de links de imagem após longo tempo em tela**: Como os endereços das fotos têm validade temporária de 1 hora, caso uma imagem falhe ao exibir após muito tempo aberto, a interface deve manter o layout íntegro (sem quebra visual) e permitir recarregar a página para obter imagens atualizadas.

## Requisitos *(obrigatório)*

### Requisitos Funcionais

- **FR-001**: O sistema DEVE disponibilizar as rotas protegidas de estudante `/anuncios/novo` (criação), `/anuncios/:id` (detalhe) e `/anuncios/:id/editar` (edição).
- **FR-002**: O sistema DEVE obter dinamicamente as listas de categorias e de estados de conservação (`novo`, `seminovo`, `usado` com seus rótulos oficiais) a partir dos dados oficiais da plataforma, sem fixar esses valores estaticamente na interface, tratando explicitamente estados de carregamento, erro (com opção de nova tentativa) e lista vazia.
- **FR-003**: O formulário de criação em `/anuncios/novo` DEVE conter os campos: título (obrigatório, até 100 caracteres), descrição (obrigatória, até 2.000 caracteres), modalidade (`venda` ou `doação`, obrigatória), preço (condicional à modalidade), estado de conservação (obrigatório, dentre os valores retornados), categoria (obrigatória, dentre as retornadas), local de entrega (obrigatório, texto livre com até 200 caracteres) e fotos (obrigatório).
- **FR-004**: O sistema DEVE exigir preço maior que zero quando a modalidade for `venda`, e DEVE ocultar o campo de preço e não exigir nem armazenar valor de preço quando a modalidade for `doação`.
- **FR-005**: Na criação de anúncio, o sistema DEVE exigir de 1 a 10 fotos nos formatos JPEG, PNG ou WebP, com até 5 MB cada, oferecendo pré-visualização, remoção individual e escolha da foto de capa (assumindo a primeira foto como capa por padrão e reatribuindo automaticamente para a primeira foto restante caso a capa escolhida seja removida).
- **FR-006**: Todo anúncio criado com dados válidos DEVE ser publicado imediatamente no estado `ativo`, sem moderação prévia, exibindo estado de carregamento durante o envio, impedindo submissões duplicadas e direcionando o anunciante para `/anuncios/:id`.
- **FR-007**: A página de detalhe `/anuncios/:id` DEVE exibir estado de carregamento inicial, tratamento de erro (com nova tentativa) e, ao carregar um anúncio disponível, apresentar: galeria de fotos na ordem configurada destacando a foto de capa e permitindo navegação entre as imagens, título, descrição, modalidade, preço em reais (apenas para vendas; oculto em doações), estado de conservação, categoria, local de entrega, estado atual do anúncio, data de publicação e identificação do anunciante com link apontando para a rota existente `/usuarios/:id`.
- **FR-008**: Na página de detalhe `/anuncios/:id`, o sistema DEVE exibir os botões "Tenho interesse" e "Negociar" desabilitados (com indicação textual de disponibilidade em etapas futuras) apenas para estudantes que não são o anunciante, mantendo ambos os botões ocultos para o próprio dono do anúncio.
- **FR-009**: Quando um estudante que não é o dono abrir diretamente `/anuncios/:id` de um anúncio cujo estado atual não é `ativo` (`pausado`, `reservado`, `vendido` ou `concluído`), o sistema DEVE exibir normalmente o detalhe do anúncio com aviso/destaque claro informando seu estado atual de indisponibilidade.
- **FR-010**: Em `/anuncios/:id`, o sistema DEVE exibir as opções de editar o anúncio (`/anuncios/:id/editar`) e de alterar o estado do anúncio exclusivamente para o estudante que é o anunciante dono do item.
- **FR-011**: O sistema DEVE permitir que apenas o anunciante edite o anúncio em `/anuncios/:id/editar`, pré-carregando todos os campos e fotos atuais, aplicando as mesmas validações e limites de texto, preço e fotos da criação e direcionando para `/anuncios/:id` após salvar com sucesso; caso um estudante que não é o dono tente acessar `/anuncios/:id/editar`, o sistema NÃO DEVE exibir o formulário de edição e DEVE apresentar mensagem clara de acesso negado em português com link para voltar a `/anuncios/:id`, recusando qualquer tentativa de salvamento sem permissão.
- **FR-012**: Na edição de fotos em `/anuncios/:id/editar`, o sistema DEVE permitir manter ou remover fotos já existentes, adicionar novas fotos válidas (JPEG, PNG ou WebP, até 5 MB cada, exibidas após as fotos mantidas, mantendo o total final entre 1 e 10 fotos) e selecionar a foto de capa entre fotos mantidas ou novas (mantendo a capa anterior se ela continuar no anúncio e nenhuma nova escolha for feita, ou assumindo a primeira foto restante caso a capa anterior seja removida), sem oferecer reordenação manual das fotos.
- **FR-013**: Na edição em `/anuncios/:id/editar`, o sistema DEVE bloquear a alteração da modalidade (exibindo-a somente para leitura, preservando a modalidade escolhida na criação), mantendo o campo de preço visível, obrigatório e editável em vendas e oculto em doações.
- **FR-014**: O sistema DEVE permitir ao anunciante alterar o estado do próprio anúncio livremente entre os 4 estados válidos para a sua modalidade (`ativo`, `pausado`, `reservado` e `vendido` para `venda`; `ativo`, `pausado`, `reservado` e `concluído` para `doação`), incluindo reativar ou alterar anúncios já marcados como `vendido` ou `concluído`.
- **FR-015**: Quando o identificador informado em `/anuncios/:id` ou `/anuncios/:id/editar` for inválido ou não corresponder a nenhum anúncio existente, o sistema DEVE exibir uma tela dedicada "Anúncio não encontrado" em português com opção para retornar às listagens (`/vendas` ou `/doacoes`).
- **FR-016**: Em todas as operações de criação, carregamento de detalhe, edição e alteração de estado, o sistema DEVE indicar carregamento, impedir envios repetidos e exibir mensagens de erro claras em português em caso de falha ou dado inválido, preservando os dados preenchidos nos formulários.
- **FR-017**: Toda a interface, rótulos de campos, nomes de estados e mensagens de validação, orientação ou erro relacionadas a anúncios DEVEM estar em português.

### Entidades Principais

- **Anúncio**: Item ofertado por um estudante para venda ou doação no marketplace. Atributos conceituais: identificador único, título (até 100 caracteres), descrição (até 2.000 caracteres), modalidade (`venda` ou `doação`), preço em reais (obrigatório e positivo em venda; ausente em doação), estado de conservação, categoria, local de entrega (até 200 caracteres), estado do ciclo de vida (`ativo`, `pausado`, `reservado`, `vendido` para vendas, `concluído` para doações), data de publicação, data de atualização, lista ordenada de fotos, foto de capa e vínculo com o anunciante.
- **Foto de Anúncio**: Imagem associada a um anúncio para ilustrar o item ofertado. Atributos conceituais: identificador único, imagem (JPEG, PNG ou WebP com até 5 MB), ordem de exibição e indicador de foto de capa (no máximo e exatamente uma foto marcada como capa em todo anúncio salvo).
- **Categoria**: Classificação temática do anúncio obtida dinamicamente da plataforma para organização dos itens. Atributos conceituais: identificador único, nome de exibição e identificador textual amigável.
- **Estado de Conservação**: Classificação oficial da condição física do item ofertado, obtida dinamicamente da plataforma (`novo`, `seminovo` e `usado`, com seus respectivos rótulos de exibição).
- **Anunciante**: Estudante autenticado autor do anúncio, único autorizado a editar seus dados/fotos e alterar seu estado, cujo resumo (nome, curso, contato quando informado, foto de perfil opcional) é exibido no detalhe com vínculo para seu perfil.

## Critérios de Sucesso *(obrigatório)*

### Resultados Mensuráveis

- **SC-001**: Estudantes autenticados conseguem preencher, anexar fotos com pré-visualização e publicar um novo anúncio válido em menos de 3 minutos, vendo o anúncio publicado imediatamente após a confirmação.
- **SC-002**: 100% das tentativas de publicação ou edição com dados inválidos (preço ausente ou não positivo em venda, quantidade de fotos fora de 1 a 10, formato/tamanho de imagem inválido ou textos acima do limite) são bloqueadas antes da gravação com mensagens claras em português indicando o que corrigir.
- **SC-003**: 100% dos anúncios visualizados em `/anuncios/:id` exibem todas as fotos configuradas na ordem correta com destaque da foto de capa, todos os dados obrigatórios da modalidade e link funcional para a rota do perfil do anunciante.
- **SC-004**: 100% das opções de categoria e estado de conservação apresentadas nos formulários refletem exatamente a lista fornecida dinamicamente pelo sistema, sem valores fixos divergentes.
- **SC-005**: 100% das ações exclusivas do anunciante (acesso à edição e alteração de estado) ficam restritas ao estudante autor do anúncio e aceitam apenas estados compatíveis com a modalidade (`vendido` apenas em vendas; `concluído` apenas em doações).
- **SC-006**: Em 100% dos envios de criação, edição ou alteração de estado, o usuário recebe retorno visual imediato de carregamento e resultado (sucesso ou erro claro em português), sem envios duplicados por cliques repetidos.

## Premissas e Limites de Escopo

- **Funcionalidades fora do escopo do RF03**:
  - **RF04 (Busca e listagem)**: Telas `/vendas`, `/doacoes`, filtros, ordenação e paginação estão fora desta especificação.
  - **RF02 (Perfil)**: A tela de perfil do usuário e sua edição não fazem parte do RF03; no detalhe do anúncio, o link para o perfil do anunciante apenas aponta para a rota existente `/usuarios/:id`.
  - **RF05 (Lista de interesse)**: Favoritar ou gerenciar lista de interesse pertence à Etapa 2; nesta etapa o botão "Tenho interesse" apenas aparece desabilitado conforme a documentação da Etapa 1.
  - **RF06 (Administração e remoção)**: Remoção ou moderação de anúncios por administrador e exclusão definitiva de anúncios pertencem a etapas futuras; na Etapa 1 o estudante pausa ou finaliza seu anúncio via alteração de estado.
  - **RF07 (Chat)**: Negociação e envio de mensagens pertencem à Etapa 3; nesta etapa o botão "Negociar" apenas aparece desabilitado conforme a documentação da Etapa 1.
  - **Trocas e pagamentos**: O marketplace contempla apenas venda e doação, sem trocas ou pagamento pela plataforma.
- **Limites e formatos já documentados no contrato do projeto**:
  - Os formatos aceitos (JPEG, PNG e WebP), tamanho máximo por foto (5 MB), quantidade de fotos (1 a 10), e tamanhos máximos de título (100 caracteres), descrição (2.000 caracteres) e local de entrega (200 caracteres) foram extraídos diretamente da documentação oficial da plataforma e não constituem pontos em aberto.
  - Assume-se que os campos obrigatórios de texto (título, descrição e local de entrega) não aceitam valores em branco (apenas espaços ou vazios).
- **Dependência com RF01**: A proteção de rotas para usuários não autenticados (redirecionamento para `/login`) e o tratamento global de sessão expirada seguem o especificado no RF01.
- **Destino após criação e edição**: Assume-se que, após criar um anúncio em `/anuncios/novo` ou salvar alterações em `/anuncios/:id/editar`, o estudante é redirecionado para `/anuncios/:id` do respectivo anúncio para visualizar o resultado publicado/atualizado.
- **Publicação imediata**: Não existe fila de aprovação ou estado de rascunho; todo anúncio criado já nasce `ativo`.
