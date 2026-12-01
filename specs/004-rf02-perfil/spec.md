# Especificação de Funcionalidade: RF02 – Perfil

**Feature Branch**: `004-rf02-perfil`  
**Created**: 2026-11-30  
**Status**: Draft  
**Input**: Especificação do requisito RF02 (Perfil — itens 1 a 3) do Marketplace IFPB Cajazeiras para a Etapa 1, cobrindo visualização do próprio perfil e do perfil de outros estudantes, edição dos próprios dados e envio ou troca da foto de perfil, sem detalhes de tecnologia.

## Clarifications

### Session 2026-11-30

- Q: Como o sistema deve se comportar quando o estudante abre `/usuarios/:id` com o próprio identificador e quando abre `/usuarios/:id` de um estudante que não existe (ou com identificador inválido)? → A: Redirecionar automaticamente `/usuarios/:id` do próprio usuário para `/perfil`; para estudante inexistente ou identificador inválido, exibir estado dedicado `"Estudante não encontrado"` dentro da área logada com atalho para `/vendas`.
- Q: Como devem funcionar a paginação dos anúncios no perfil, a indicação de estado no próprio perfil e a garantia de mostrar apenas anúncios ativos no perfil de outros estudantes? → A: Exibir apenas navegação entre páginas com tamanho fixo de `10` itens (sem seletor de tamanho e sem alterar o endereço da página), exibir indicador visual do estado (`Ativo`, `Pausado`, `Reservado`, `Vendido`, `Concluído`) nos cartões do próprio `/perfil` e confiar no retorno do serviço oficial para `/usuarios/:id`, desde que ele já devolva apenas anúncios ativos para outros estudantes (caso contrário, registrar como pendência no planejamento).
- Q: Como o perfil deve apresentar a ausência de foto, a ausência de telefone de contato e a ausência de anúncios em `/perfil` e em `/usuarios/:id`? → A: Sem foto, exibir avatar com as iniciais do nome; sem telefone, exibir `"Não informado"`; sem anúncios, exibir estado vazio diferenciado — em `/perfil`, mensagem convidando a publicar com atalho para `/anuncios/novo`, e em `/usuarios/:id`, `"Este estudante não possui anúncios ativos no momento"` sem atalho de criação.
- Q: Como devem funcionar a exibição do e-mail institucional, o envio ou troca da foto de perfil e o retorno após salvar as alterações em `/perfil/editar`? → A: Exibir o e-mail institucional como somente leitura em `/perfil` e em `/perfil/editar`; manter o envio ou troca da foto exclusivamente em `/perfil/editar` em seção independente com pré-visualização e botão próprio de envio (permanecendo na tela com mensagem de confirmação); ao salvar os dados textuais com sucesso, redirecionar automaticamente para `/perfil`.
- Q: Como o estudante deve acessar o próprio perfil (`/perfil`) e a tela de edição (`/perfil/editar`) a partir da navegação da aplicação? → A: Acessar `/perfil` pelo link `"Perfil"` no menu principal do cabeçalho (acrescentando-o caso ainda não exista e mantendo a saudação apenas informativa); em `/perfil`, oferecer botão `"Editar perfil"` levando a `/perfil/editar`; em `/perfil/editar`, oferecer ação `"Cancelar"`/`"Voltar"` para retornar a `/perfil`.

## Cenários de Usuário e Testes *(obrigatório)*

### História de Usuário 1 – Visualização do Próprio Perfil e do Perfil de Outro Estudante (Prioridade: P1)

Como estudante autenticado do Campus Cajazeiras do IFPB, quero visualizar meu próprio perfil com todos os meus anúncios e também acessar o perfil de outros estudantes a partir dos seus anúncios, para acompanhar minhas publicações em qualquer estágio e conhecer quem está vendendo ou doando antes de negociar.

**Por que esta prioridade**: O perfil concentra a identidade acadêmica e o catálogo de itens de cada estudante na comunidade; sem ele, o usuário não consegue revisar o conjunto dos próprios anúncios nem verificar o curso e o contato de outro anunciante.

**Teste Independente**: Pode ser testada isoladamente acessando `/perfil` com sessão de estudante ativa e acessando `/usuarios/:id` a partir de um anúncio em `/anuncios/:id`, verificando a exibição de foto, nome, curso, contato e listagem paginada de anúncios com as regras de visibilidade adequadas para o dono e para terceiros.

**Cenários de Aceite**:

1. **Dado** que sou um estudante autenticado e navego até `/perfil`, **Quando** a página conclui o carregamento, **Então** visualizo minhas informações de perfil (foto, nome, e-mail institucional em somente leitura, curso e telefone/WhatsApp para contato) e a lista de **todos os meus anúncios**, em qualquer estado (`ativo`, `pausado`, `reservado`, `vendido` ou `concluído`), ordenados pelos mais recentes primeiro, excluindo apenas anúncios removidos por moderação administrativa (que pertencem à Etapa 2).
2. **Dado** que visualizo o detalhe de um anúncio de outro estudante (`/anuncios/:id`), **Quando** clico no link do anunciante para abrir `/usuarios/:id`, **Então** visualizo foto, nome, curso e contato desse estudante acompanhados exclusivamente de seus anúncios no estado **ativo**, ordenados pelos mais recentes primeiro (anúncios `pausados`, `reservados`, `vendidos` ou `concluídos` não são exibidos para outros estudantes).
3. **Dado** que o perfil consultado possui anúncios listados, **Quando** observo cada cartão de anúncio em `/perfil` ou `/usuarios/:id`, **Então** cada item reutiliza o mesmo formato visual da listagem do marketplace (foto de capa, título, preço formatado em moeda brasileira apenas em vendas e oculto em doações, categoria, estado de conservação, nome do anunciante e data de publicação), exibindo adicionalmente no próprio perfil (`/perfil`) um indicador visual do estado atual do anúncio (`Ativo`, `Pausado`, `Reservado`, `Vendido` ou `Concluído`), e clicar em um item leva à página de detalhe `/anuncios/:id`.
4. **Dado** que o estudante possui mais anúncios do que o limite de uma página, **Quando** consulto a seção de anúncios em `/perfil` ou `/usuarios/:id`, **Então** os resultados são apresentados de forma paginada com navegação entre páginas e tamanho fixo de `10` itens por página (sem seletor de tamanho e sem alterar o endereço da página).
5. **Dado** que abro `/usuarios/:id` informando o identificador do meu próprio usuário autenticado, **Quando** a página resolve o perfil consultado, **Então** sou redirecionado automaticamente para `/perfil`; **Quando** abro `/usuarios/:id` com um identificador inexistente ou inválido, **Então** visualizo o estado dedicado `"Estudante não encontrado"` dentro da área logada com atalho para retornar às listagens em `/vendas`.
6. **Dado** que o perfil exibido não possui foto de perfil ou não possui telefone cadastrado, **Quando** a página carrega, **Então** o sistema exibe um avatar com as iniciais do nome no lugar da foto e exibe `"Não informado"` no campo de contato; **Quando** não há anúncios para exibir, `/perfil` apresenta mensagem convidando o estudante a publicar com atalho para `/anuncios/novo`, enquanto `/usuarios/:id` exibe `"Este estudante não possui anúncios ativos no momento"` sem atalho de criação.
7. **Dado** que estou autenticado em qualquer tela do marketplace, **Quando** desejo ver meu perfil ou editar meus dados, **Então** acesso `/perfil` exclusivamente pelo link `"Perfil"` no menu principal do cabeçalho (garantindo sua presença no cabeçalho e mantendo a saudação apenas informativa), acesso `/perfil/editar` pelo botão `"Editar perfil"` exibido em `/perfil`, e disponho em `/perfil/editar` de ação `"Cancelar"`/`"Voltar"` para retornar a `/perfil`.
8. **Dado** que ocorre lentidão ou falha ao carregar os dados do perfil ou a lista de anúncios do perfil, **Quando** abro `/perfil` ou `/usuarios/:id`, **Então** o sistema apresenta indicador visual de carregamento enquanto obtém os dados e, em caso de erro, exibe mensagem clara em português com opção "Tentar novamente" sem impedir o funcionamento do restante da tela que tenha carregado normalmente.

---

### História de Usuário 2 – Edição dos Próprios Dados do Perfil (Prioridade: P2)

Como estudante autenticado, quero editar meus dados pessoais permitidos (nome, curso e telefone/WhatsApp), para manter minhas informações corretas e meu contato atualizado para os interessados nos meus anúncios.

**Por que esta prioridade**: Permite que o estudante corrija nome, atualize troca de curso ou adicione/remova telefone de contato após o cadastro, aumentando a confiabilidade e facilitando combinações presenciais de entrega.

**Teste Independente**: Pode ser testada isoladamente acessando `/perfil/editar` a partir de `/perfil`, alterando nome, curso (escolhido da lista dinâmica do campus) e telefone (inclusive deixando o telefone vazio para removê-lo), salvando e confirmando a persistência tanto no perfil quanto no nome exibido na sessão atual.

**Cenários de Aceite**:

1. **Dado** que sou um estudante autenticado e acesso `/perfil/editar` por meio do botão `"Editar perfil"` em `/perfil`, **Quando** a tela carrega, **Então** o sistema obtém dinamicamente a lista oficial de cursos do campus (sem valores fixos na interface), exibe os campos **nome**, **curso** e **telefone/WhatsApp** preenchidos com meus dados atuais, exibe o **e-mail institucional** como campo informativo em somente leitura (impedido de edição) e disponibiliza uma ação `"Cancelar"`/`"Voltar"` para retornar a `/perfil` sem salvar alterações.
2. **Dado** que altero dados válidos em `/perfil/editar` (nome obrigatório com até 100 caracteres, curso obrigatório selecionado dentre os cursos do campus e telefone opcional com 8 a 20 caracteres válidos entre dígitos, espaços, parênteses, sinal de mais e hífen — ou vazio para remover o contato), **Quando** confirmo o salvamento, **Então** o sistema exibe indicação de carregamento bloqueando envios duplicados, atualiza imediatamente meus dados exibidos na sessão autenticada atual (como a saudação na barra superior) sem exigir novo login e redireciona automaticamente para `/perfil`.
3. **Dado** que tento salvar `/perfil/editar` com nome vazio ou acima de 100 caracteres, sem curso selecionado ou com telefone em formato inválido, **Quando** confirmo o envio, **Então** o sistema impede a gravação e exibe mensagens de erro claras em português apontando o problema, preservando os valores digitados.
4. **Dado** que ocorre falha ao carregar a lista de cursos do campus ou ao enviar a atualização dos dados em `/perfil/editar`, **Quando** a operação falha, **Então** o sistema exibe mensagem clara em português explicando o erro e oferece opção para tentar novamente, preservando o que o usuário já preencheu.

---

### História de Usuário 3 – Envio ou Troca da Foto de Perfil (Prioridade: P2)

Como estudante autenticado, quero enviar uma foto de perfil ou substituir a imagem atual, para facilitar minha identificação pelos demais estudantes do campus ao anunciar ou negociar.

**Por que esta prioridade**: Uma foto de perfil fortalece a confiança entre estudantes que realizam transações presenciais no campus, complementando a edição dos dados textuais sem bloquear o uso básico do perfil.

**Teste Independente**: Pode ser testada isoladamente enviando uma imagem válida (JPEG, PNG ou WebP até 5 MB) e tentando enviar um arquivo inválido (formato não suportado ou acima de 5 MB), verificando que a imagem aceita atualiza imediatamente o perfil e a sessão atual, enquanto arquivos inválidos são recusados com mensagem clara.

**Cenários de Aceite**:

1. **Dado** que sou um estudante autenticado na seção independente de foto em `/perfil/editar` (sem foto de perfil ou com uma foto já cadastrada), **Quando** seleciono uma imagem válida no formato **JPEG**, **PNG** ou **WebP** com tamanho de até **5 MB**, visualizo a pré-visualização da escolha e confirmo no botão próprio de envio, **Então** o sistema exibe indicação de carregamento durante a transferência, evita envios repetidos, atualiza a foto exibida no perfil e na sessão atual e permanece em `/perfil/editar` apresentando mensagem clara de confirmação em português.
2. **Dado** que tento enviar um arquivo que não seja imagem nos formatos **JPEG**, **PNG** ou **WebP**, ou uma imagem com tamanho superior a **5 MB**, **Quando** seleciono ou envio o arquivo, **Então** o sistema recusa o arquivo com mensagem clara em português informando o formato ou limite aceito e mantém intacta a foto anterior (se houver).
3. **Dado** que ocorre falha de comunicação ou rejeição ao enviar a foto de perfil, **Quando** o envio falha, **Então** o sistema exibe mensagem clara em português permitindo tentar novamente, sem perder a foto anterior nem alterações ainda não salvas nos demais campos do perfil.
4. **Dado** que já possuo uma foto de perfil cadastrada na Etapa 1, **Quando** utilizo a funcionalidade de foto do perfil, **Então** posso apenas enviar uma nova foto ou substituir a atual, não havendo funcionalidade de exclusão isolada de foto sem substituição nesta etapa.

---

### Casos de Borda

- **Acesso sem autenticação**: Visitante sem sessão ativa que tentar abrir `/perfil`, `/perfil/editar` ou `/usuarios/:id` é redirecionado para `/login` preservando o endereço de destino para retorno após autenticação (conforme RF01).
- **Estudante inexistente ou identificador inválido em `/usuarios/:id`**: Exibe estado dedicado `"Estudante não encontrado"` dentro da área logada, com atalho para retornar às listagens em `/vendas`.
- **Acesso a `/usuarios/:id` com o identificador do próprio usuário logado**: Redireciona automaticamente o estudante para `/perfil`, exibindo seu próprio perfil completo.
- **Estudante sem foto de perfil ou sem telefone cadastrado**: Exibe avatar com as iniciais do nome no lugar da foto e exibe `"Não informado"` no campo de contato.
- **Expiração ou falha temporária ao carregar imagens**: Os endereços de foto fornecidos pela plataforma têm validade temporária de 1 hora; caso a foto de perfil do estudante ou alguma foto de capa dos anúncios listados falhe ao carregar após longo tempo com a tela aberta, o sistema exibe substituto visual claro mantendo o layout íntegro.
- **Remoção do telefone de contato**: Como o telefone/WhatsApp é opcional no perfil, limpar completamente o campo na edição e salvar deve remover o telefone anteriormente cadastrado sem exigir um novo número.
- **Falhas independentes entre seções da tela**: Caso os dados principais do perfil carreguem mas a lista de anúncios falhe (ou em `/perfil/editar` ocorra erro na lista de cursos), o usuário recebe aviso específico com "Tentar novamente" sem ocultar os dados já disponíveis.
- **Anúncios removidos pela administração**: A exibição de anúncios removidos pelo administrador com a marcação `"Removido pelo administrador"` e o motivo da remoção (item 4 do RF02) faz parte da Etapa 2 e fica fora desta entrega.

## Requisitos *(obrigatório)*

### Requisitos Funcionais

- **FR-001**: O sistema DEVE disponibilizar as rotas protegidas de estudante `/perfil`, `/perfil/editar` e `/usuarios/:id`, redirecionando visitantes não autenticados para `/login` com preservação do destino (RF01).
- **FR-002**: A rota `/perfil` DEVE exibir os dados do estudante autenticado (foto, nome, e-mail institucional em somente leitura, curso e contato) e a lista de **todos os seus anúncios** em qualquer estado permitido na Etapa 1 (`ativo`, `pausado`, `reservado`, `vendido` e `concluído`), ordenados dos mais recentes para os mais antigos.
- **FR-003**: A rota `/usuarios/:id` DEVE exibir o perfil de um estudante (foto, nome, curso e contato) e os seus anúncios ordenados dos mais recentes primeiro, garantindo que outros estudantes visualizem exclusivamente anúncios no estado **ativo** (e não visualizem itens `pausados`, `reservados`, `vendidos` ou `concluídos`), acessível inclusive pelo link do anunciante presente em `/anuncios/:id`.
- **FR-004**: A lista de anúncios exibida em `/perfil` e `/usuarios/:id` DEVE reutilizar o mesmo formato resumido de item definido para a listagem do RF04 (foto de capa, título, preço formatado em reais quando for venda e oculto em doação, categoria, estado de conservação, nome do anunciante e data de publicação), direcionando para `/anuncios/:id` ao clicar em um anúncio.
- **FR-005**: O estudante autenticado DEVE poder editar seus próprios dados em `/perfil/editar`, podendo alterar **nome** (obrigatório, até 100 caracteres), **curso** (obrigatório, escolhido dentre os cursos do campus carregados dinamicamente) e **telefone/WhatsApp** (opcional, de 8 a 20 caracteres com dígitos, espaços, parênteses, `+` ou hífen; quando deixado vazio, remove o telefone cadastrado). O **e-mail institucional** DEVE ser exibido como informação somente leitura em `/perfil` e em `/perfil/editar` (sem permitir alteração), e após salvar os dados textuais com sucesso o sistema DEVE redirecionar automaticamente o estudante para `/perfil`.
- **FR-006**: Ao salvar com sucesso os dados do perfil ou a foto de perfil, o sistema DEVE atualizar imediatamente os dados do usuário autenticado mantidos na sessão ativa (incluindo o nome exibido na barra de navegação superior e demais pontos da sessão), sem obrigar o estudante a sair e entrar novamente.
- **FR-007**: A listagem de anúncios em `/perfil` e `/usuarios/:id` DEVE exibir paginação tradicional com navegação entre páginas e tamanho fixo de `10` itens por página (a partir da página `1`, ordenados dos mais recentes para os mais antigos), sem seletor de quantidade por página e sem alterar o endereço da página.
- **FR-008**: O sistema DEVE permitir ao estudante enviar ou trocar sua foto de perfil exclusivamente na tela `/perfil/editar`, em seção independente com pré-visualização da imagem escolhida e botão próprio de envio, aceitando apenas arquivos **JPEG**, **PNG** ou **WebP** de até **5 MB** (recusando formatos inválidos ou arquivos acima de 5 MB com mensagem clara em português e sem oferecer remoção isolada de foto na Etapa 1); após o envio bem-sucedido, o sistema DEVE permanecer em `/perfil/editar` exibindo a foto atualizada e mensagem clara de confirmação.
- **FR-009**: Ao abrir `/usuarios/:id` para um estudante inexistente ou com identificador inválido, o sistema DEVE exibir um estado dedicado com a mensagem `"Estudante não encontrado"` dentro da área logada e um atalho para retornar às listagens em `/vendas`.
- **FR-010**: Na exibição dos anúncios do perfil, o sistema DEVE exibir um indicador visual do estado atual (`Ativo`, `Pausado`, `Reservado`, `Vendido` ou `Concluído`) nos cartões do próprio perfil (`/perfil`) e confiar na filtragem oficial do serviço de listagem em `/usuarios/:id`, condicionada à verificação prática de que o serviço devolve apenas anúncios ativos para quem não é o dono (caso contrário, tratar como pendência explícita no planejamento).
- **FR-011**: Quando o estudante não possuir foto de perfil cadastrada, o sistema DEVE exibir um avatar com as iniciais do seu nome; quando não possuir telefone cadastrado, o sistema DEVE exibir `"Não informado"` no campo de contato.
- **FR-012**: Quando o estudante autenticado abrir `/usuarios/:id` informando o próprio identificador (por exemplo, a partir de um anúncio publicado por ele), o sistema DEVE redirecioná-lo automaticamente para `/perfil`.
- **FR-013**: Quando o perfil não possuir anúncios para exibir, o sistema DEVE apresentar estado vazio diferenciado: em `/perfil`, exibir mensagem clara em português convidando o estudante a publicar seu primeiro item acompanhada de atalho para `/anuncios/novo`; em `/usuarios/:id`, exibir `"Este estudante não possui anúncios ativos no momento"` sem atalho de criação.
- **FR-014**: O estudante DEVE acessar `/perfil` por meio do link `"Perfil"` no menu principal do cabeçalho (acrescentando esse link caso ainda não exista e mantendo a saudação do usuário apenas informativa), acessar `/perfil/editar` por meio do botão `"Editar perfil"` exibido em `/perfil`, e dispor em `/perfil/editar` de uma ação `"Cancelar"`/`"Voltar"` para retornar a `/perfil`.
- **FR-015**: Toda a interface, validações de formulário, estados vazios, indicadores de carregamento e mensagens de erro DEVEM estar em português, com tratamento explícito de carregamento e erro (com opção "Tentar novamente") para os dados do perfil, os anúncios do estudante, a lista dinâmica de cursos e o envio de dados ou foto.

### Entidades Principais

- **Perfil de Estudante**: Representação pública dos dados de um estudante visível em `/usuarios/:id` e base do próprio perfil. Atributos conceituais: identificador único, nome completo, curso do campus (identificador e nome), telefone/WhatsApp de contato (opcional) e imagem de foto de perfil (opcional, com validade temporária).
- **Estudante Autenticado**: Dados do estudante conectado mantidos na sessão ativa, estendendo o perfil com e-mail institucional (`@academico.ifpb.edu.br`, não editável) e papel na plataforma.
- **Curso**: Curso oficial do Campus Cajazeiras obtido dinamicamente da plataforma para seleção na edição de perfil. Atributos conceituais: identificador único e nome de exibição.
- **Resumo de Anúncio no Perfil**: Representação resumida de um anúncio pertencente ao estudante exibido na listagem do perfil, compartilhando os mesmos atributos do resumo da busca (identificador, título, modalidade, preço em reais para vendas, estado atual do anúncio, estado de conservação, categoria, imagem de capa, nome do anunciante e data de publicação).

## Critérios de Sucesso *(obrigatório)*

### Resultados Mensuráveis

- **SC-001**: 100% dos acessos autenticados a `/perfil` exibem corretamente foto (ou avatar com iniciais quando ausente), nome, e-mail institucional em somente leitura, curso, contato (ou `"Não informado"` quando ausente) e todos os anúncios do próprio usuário em qualquer estado permitido na Etapa 1 (`ativo`, `pausado`, `reservado`, `vendido`, `concluído`), ordenados pelos mais recentes primeiro.
- **SC-002**: 100% dos acessos de um estudante a `/usuarios/:id` de outro estudante exibem exclusivamente os anúncios no estado `ativo`, sem vazar nenhum item `pausado`, `reservado`, `vendido` ou `concluído`.
- **SC-003**: Estudantes conseguem acessar `/perfil`, navegar até `/perfil/editar`, alterar nome, curso ou telefone e salvar as mudanças em menos de 1 minuto, vendo a atualização refletida imediatamente na interface sem precisar fazer novo login.
- **SC-004**: 100% das tentativas de envio de foto de perfil fora dos formatos JPEG, PNG ou WebP ou acima de 5 MB são bloqueadas com mensagem clara em português, enquanto 100% dos envios válidos atualizam a imagem exibida no perfil e na sessão atual.
- **SC-005**: 100% das opções de curso disponíveis em `/perfil/editar` refletem dinamicamente a lista oficial obtida da plataforma, sem listas fixas divergentes.
- **SC-006**: 100% dos estados de carregamento, erro de comunicação, perfil inexistente e ausência de anúncios fornecem feedback claro em português e opção de recuperação sem deixar a tela travada.

## Premissas e Limites de Escopo

- **Fatos já definidos na documentação oficial (não reabertos)**:
  - Campos editáveis do estudante: **nome** (obrigatório, até 100 caracteres), **curso** (obrigatório, dentre os cursos oficiais da plataforma) e **telefone/WhatsApp** (opcional, 8 a 20 caracteres com números, espaços, parênteses, `+` ou hífen; vazio ou ausente remove o telefone). O **e-mail institucional não pode ser alterado**.
  - Regras de foto de perfil: formatos aceitos **JPEG**, **PNG** e **WebP**, com tamanho máximo de **5 MB**; não há ação de remoção isolada de foto na Etapa 1.
  - Paginação padrão da listagem de anúncios de um usuário: iniciando na página `1`, ordenação fixa do mais recente para o mais antigo, tamanho padrão `10` com suporte a `5`, `10`, `25` ou `50` itens por página.
  - Regra de visibilidade por perfil: o serviço de listagem de anúncios de um estudante prevê retornar todos os anúncios para o próprio dono e somente os ativos para terceiros; essa condição deve ser confirmada na prática durante o planejamento/implementação e registrada como pendência caso haja divergência.
- **Funcionalidades fora do escopo desta especificação**:
  - **Item 4 do RF02 (Etapa 2)**: exibição de anúncios removidos pelo administrador em `/perfil` com a marcação `"Removido pelo administrador"` e motivo da remoção (vinculado ao RF06 na Etapa 2).
  - **RF03 (Criação, detalhe, edição e troca de estado de anúncios)**: esta especificação apenas reutiliza o link existente em `/anuncios/:id` para visitar `/usuarios/:id`, direciona cliques nos cartões do perfil para `/anuncios/:id` e oferece atalho para `/anuncios/novo` no estado vazio de `/perfil`.
  - **RF04 (Busca e listagem com filtros e ordenação)**: busca por modalidade, categoria, faixa de preço e ordenação pertencem a `/vendas` e `/doacoes`, reaproveitando aqui apenas a apresentação resumida dos itens.
  - **Alteração de e-mail ou senha**: não existem rotas nem fluxos de alteração de e-mail ou senha na Etapa 1.
  - **RF05, RF06 e RF07**: lista de interesse, moderação administrativa e chat interno pertencem às Etapas 2 e 3.
- **Dependências com outros requisitos da Etapa 1**:
  - **RF01 (Autenticação e cadastro)**: protege as rotas `/perfil`, `/perfil/editar` e `/usuarios/:id`, mantém a sessão do usuário logado atualizada após edições e redireciona visitantes para `/login` preservando o destino.
  - **RF03 (Anúncios)**: já fornece em `/anuncios/:id` o link para `/usuarios/:id` do anunciante.
  - **RF04 (Busca e listagem)**: compartilha o formato visual do item resumido de anúncio exibido na listagem do perfil.
