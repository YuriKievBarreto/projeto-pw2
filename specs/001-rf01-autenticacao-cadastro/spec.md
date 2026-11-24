# Especificação de Funcionalidade: RF01 – Autenticação e Cadastro

**Feature Branch**: `001-rf01-autenticacao-cadastro`
**Created**: 2026-11-24
**Status**: Draft
**Input**: Especificação do requisito RF01 (Autenticação e cadastro) do Marketplace IFPB Cajazeiras para a Etapa 1, definindo o que o sistema faz e por quê, em histórias de usuário com critérios de aceite e sem citar tecnologia.

## Clarifications

### Session 2026-11-24

- Q: Na Etapa 1, como o sistema deve tratar o acesso sem sessão a endereços iniciados por `/admin` e à página `/admin/login`? → A: Redirecionar qualquer acesso sem sessão em `/admin/*` para `/admin/login` e exibir em `/admin/login` uma tela pública reservada informando que o acesso administrativo estará disponível na Etapa 2.
- Q: Após o login, o estudante deve retornar à página protegida que tentou acessar antes ou ir sempre para `/vendas`, e o que deve acontecer se um estudante já autenticado abrir `/login` ou `/cadastro`? → A: Após login, retornar à página protegida originalmente solicitada (ou `/vendas` por padrão); após cadastro, ir para `/vendas`; estudante já autenticado que abrir `/login` ou `/cadastro` é redirecionado para `/vendas`.
- Q: O que o sistema deve fazer se a sessão de 24 horas expirar enquanto o estudante está navegando ou executando uma ação em uma tela autenticada? → A: Encerrar a sessão imediatamente, redirecionar para `/login` preservando o endereço atual para retorno após login e exibir aviso claro informando que a sessão expirou.

## Cenários de Usuário e Testes *(obrigatório)*

### História de Usuário 1 – Cadastro de Novo Estudante (Prioridade: P1)

Como visitante que estuda no Campus Cajazeiras do IFPB, quero criar minha conta no marketplace informando meus dados básicos e meu curso, para poder acessar a plataforma e anunciar ou buscar itens com segurança dentro da comunidade acadêmica.

**Por que esta prioridade**: Sem o cadastro funcional, nenhum novo estudante consegue ingressar no marketplace nem utilizar as demais funcionalidades da plataforma.

**Teste Independente**: Pode ser testada isoladamente acessando `/cadastro` sem sessão ativa, preenchendo dados válidos com um e-mail `@academico.ifpb.edu.br` inédito e um curso da lista exibida, e confirmando que a conta é criada e a sessão já se inicia automaticamente.

**Cenários de Aceite**:

1. **Dado** que sou um visitante na tela `/cadastro`, **Quando** a página é aberta, **Então** o sistema busca e exibe a lista oficial de cursos do Campus Cajazeiras (mostrando indicação de carregamento enquanto os cursos são obtidos) e disponibiliza os campos: nome, e-mail, senha, curso e telefone/WhatsApp (identificado como opcional).
2. **Dado** que estou em `/cadastro` com a lista de cursos carregada, **Quando** informo nome válido (até 100 caracteres), e-mail institucional inédito terminado em `@academico.ifpb.edu.br` (independentemente de letras maiúsculas ou minúsculas), senha entre 6 e 72 caracteres, um curso da lista e telefone opcional vazio ou em formato válido (8 a 20 caracteres com dígitos, espaços, parênteses, `+` ou `-`), e envio o formulário, **Então** minha conta de estudante é criada, minha sessão autenticada é iniciada imediatamente sem precisar fazer login novamente e sou direcionado para `/vendas`.
3. **Dado** que estou em `/cadastro`, **Quando** informo um e-mail que não termina com `@academico.ifpb.edu.br` e tento enviar o formulário, **Então** o cadastro é rejeitado antes de concluir e o sistema exibe mensagem de erro clara em português explicando que apenas e-mails institucionais `@academico.ifpb.edu.br` são permitidos.
4. **Dado** que estou em `/cadastro`, **Quando** tento cadastrar um e-mail institucional que já pertence a outra conta, **Então** o cadastro não é concluído e o sistema exibe mensagem clara em português informando que o e-mail já está cadastrado.
5. **Dado** que estou em `/cadastro`, **Quando** deixo de preencher nome, e-mail, senha ou curso, ou informo nome com mais de 100 caracteres, senha com menos de 6 ou mais de 72 caracteres, ou telefone em formato inválido, **Então** o sistema impede a conclusão do cadastro e exibe mensagens de erro claras em português indicando cada campo inválido.
6. **Dado** que estou em `/cadastro`, **Quando** envio o formulário, **Então** o sistema exibe indicação visual de carregamento durante o processamento e impede envios duplicados até receber a resposta.
7. **Dado** que estou em `/cadastro`, **Quando** ocorre falha ao carregar a lista de cursos ou a lista retorna vazia, **Então** o sistema exibe mensagem clara em português informando a situação (erro ou ausência de cursos disponíveis) e impede o envio de cadastro sem curso selecionado.
8. **Dado** que estou em `/cadastro` mas já possuo conta, **Quando** aciono o link para entrar, **Então** sou direcionado para `/login`.

---

### História de Usuário 2 – Login de Estudante Cadastrado (Prioridade: P1)

Como estudante já cadastrado no marketplace, quero entrar na plataforma informando meu e-mail e minha senha, para acessar anúncios, buscar itens e gerenciar meu perfil e minhas publicações.

**Por que esta prioridade**: É o ponto de entrada recorrente de todos os estudantes já cadastrados; sem o login, o retorno à plataforma fica inviável.

**Teste Independente**: Pode ser testada isoladamente acessando `/login` sem sessão ativa com credenciais válidas e inválidas de um estudante previamente cadastrado, verificando o início da sessão no sucesso e a mensagem de erro na falha.

**Cenários de Aceite**:

1. **Dado** que sou um visitante na tela `/login`, **Quando** informo e-mail e senha corretos de uma conta de estudante cadastrada e confirmo o envio, **Então** o sistema autentica minha conta, inicia minha sessão e me direciona de volta à página protegida originalmente solicitada (quando cheguei a `/login` por redirecionamento) ou para `/vendas` quando não houver destino anterior.
2. **Dado** que estou em `/login`, **Quando** informo e-mail não cadastrado ou senha incorreta e envio o formulário, **Então** permaneço em `/login` e o sistema exibe mensagem clara em português informando que o e-mail ou a senha estão incorretos, sem revelar qual dos dois campos falhou.
3. **Dado** que estou em `/login`, **Quando** tento enviar o formulário com e-mail ou senha em branco, **Então** o envio é bloqueado e o sistema sinaliza os campos obrigatórios com mensagens claras em português.
4. **Dado** que estou em `/login`, **Quando** envio minhas credenciais, **Então** o sistema exibe indicação visual de carregamento enquanto autentica e evita envios duplicados; caso ocorra falha de comunicação, exibe mensagem de erro clara em português.
5. **Dado** que estou em `/login` e ainda não tenho conta, **Quando** aciono o link para cadastro, **Então** sou direcionado para `/cadastro`.

---

### História de Usuário 3 – Proteção de Acesso e Redirecionamento de Rotas (Prioridade: P1)

Como gestor da plataforma e estudante participante, quero que todas as áreas internas do marketplace sejam restritas a usuários autenticados, para garantir que anúncios, perfis e dados de contato fiquem visíveis apenas para a comunidade autenticada do Campus Cajazeiras.

**Por que esta prioridade**: O isolamento de acesso é uma regra central de privacidade e segurança da plataforma — visitantes só podem se cadastrar ou fazer login.

**Teste Independente**: Pode ser testada isoladamente sem sessão ativa tentando abrir diretamente cada endereço interno do marketplace (`/`, `/vendas`, `/doacoes`, `/anuncios/novo`, `/anuncios/1`, `/perfil`, `/perfil/editar`, `/usuarios/1`) e verificando o redirecionamento imediato para `/login` sem exibição de dados restritos.

**Cenários de Aceite**:

1. **Dado** que sou um visitante sem sessão ativa, **Quando** acesso `/login`, `/cadastro` ou `/admin/login`, **Então** o sistema exibe normalmente a respectiva tela pública.
2. **Dado** que sou um visitante sem sessão ativa, **Quando** tento acessar qualquer tela de estudante (`/`, `/vendas`, `/doacoes`, `/anuncios/novo`, `/anuncios/:id`, `/anuncios/:id/editar`, `/perfil`, `/perfil/editar` ou `/usuarios/:id`), **Então** sou redirecionado automaticamente para `/login` sem visualizar o conteúdo restrito.
3. **Dado** que sou um visitante sem sessão ativa, **Quando** tento acessar qualquer endereço iniciado por `/admin` (exceto `/admin/login`), **Então** sou redirecionado automaticamente para `/admin/login`, onde o sistema exibe uma tela pública reservada informando que o acesso administrativo estará disponível na Etapa 2.
4. **Dado** que já sou um estudante autenticado, **Quando** acesso `/login` ou `/cadastro`, **Então** sou redirecionado automaticamente para `/vendas`.
5. **Dado** que sou visitante ou estudante autenticado, **Quando** acesso um endereço inexistente fora das telas conhecidas do sistema, **Então** o sistema exibe a tela de "Página não encontrada".

---

### História de Usuário 4 – Manutenção e Restauração da Sessão (Prioridade: P2)

Como estudante autenticado, quero que minha sessão permaneça ativa quando eu recarregar a página ou retornar ao marketplace dentro do período de validade da sessão, para não precisar digitar e-mail e senha a cada atualização da tela.

**Por que esta prioridade**: Evita atrito contínuo na navegação cotidiana e garante que links internos e recarregamentos funcionem sem expulsar o estudante autenticado.

**Teste Independente**: Pode ser testada autenticando um estudante, recarregando uma página protegida (como `/vendas` ou `/perfil`) e verificando que o usuário continua autenticado com seus dados restaurados; e repetindo o teste após invalidação/expiração da sessão para confirmar o redirecionamento a `/login`.

**Cenários de Aceite**:

1. **Dado** que estou autenticado com uma sessão válida (dentro da validade padrão de 24 horas), **Quando** recarrego a página ou reabro o marketplace em uma rota protegida, **Então** o sistema exibe um estado de carregamento enquanto valida a sessão, restaura meus dados de usuário autenticado e mantém o acesso à tela solicitada.
2. **Dado** que tenho uma sessão salva cujo prazo de validade expirou ou que se tornou inválida, **Quando** recarrego a página ou tento acessar uma rota protegida, **Então** o sistema descarta a sessão inválida e me redireciona para `/login`.
3. **Dado** que estou navegando ativamente na plataforma e minha sessão de 24 horas expira durante o uso, **Quando** executo uma ação que depende de autenticação, **Então** o sistema encerra a sessão imediatamente, descarta os dados persistidos, me redireciona para `/login` preservando o endereço atual para retorno após novo login e exibe um aviso claro em português informando que a sessão expirou.

---

### História de Usuário 5 – Logout (Encerramento de Sessão) (Prioridade: P2)

Como estudante autenticado, quero poder encerrar minha sessão manualmente a qualquer momento, para proteger minha conta ao utilizar computadores compartilhados (como laboratórios do campus) ou alternar para outra conta.

**Por que esta prioridade**: Essencial para a segurança de estudantes que acessam o marketplace em equipamentos do campus ou compartilhados.

**Teste Independente**: Pode ser testada autenticando um estudante, acionando a opção de sair, verificando o redirecionamento imediato para `/login` e confirmando que recarregar a página ou tentar reabrir uma rota protegida exige novo login.

**Cenários de Aceite**:

1. **Dado** que estou autenticado em qualquer tela da área de estudante, **Quando** aciono a opção de sair (logout), **Então** minha sessão é encerrada, os dados de autenticação persistidos são removidos e sou redirecionado para `/login`.
2. **Dado** que acabei de encerrar minha sessão por logout, **Quando** recarrego a página ou tento acessar diretamente uma rota protegida (por exemplo, `/vendas` ou `/perfil`), **Então** a sessão não é restaurada e o sistema me mantém ou redireciona para `/login`.

---

### Casos de Borda

- **E-mail com letras maiúsculas ou espaços acidentais**: O domínio `@academico.ifpb.edu.br` deve ser aceito independentemente de maiúsculas/minúsculas (por exemplo, `Nome@ACADEMICO.IFPB.EDU.BR`), e a unicidade do e-mail também não diferencia maiúsculas de minúsculas.
- **Falha na obtenção da lista de cursos em `/cadastro`**: Quando o serviço estiver indisponível ou retornar erro ao carregar os cursos, a tela deve apresentar mensagem clara de erro em português e permitir nova tentativa sem travar a interface.
- **Lista de cursos vazia**: Caso nenhum curso seja retornado, a tela de cadastro deve informar claramente que não há cursos disponíveis no momento e impedir o envio do formulário sem curso válido.
- **Recarregamento durante verificação de sessão**: Enquanto o sistema verifica se a sessão persistida ainda é válida ao abrir uma rota protegida, não deve expor brevemente conteúdo restrito nem redirecionar prematuramente para `/login` antes de concluir a verificação.
- **Telefone em branco no cadastro**: Como o telefone/WhatsApp é opcional, deixá-lo em branco não deve gerar erro de validação; porém, se preenchido, precisa respeitar o formato aceito (8 a 20 caracteres com dígitos, espaços, parênteses, `+` ou `-`).
- **Indisponibilidade temporária ao fazer login ou cadastro**: Quando não for possível completar a autenticação por erro de serviço/conexão, os dados digitados (exceto ou conforme boa prática de formulário) não devem causar falha silenciosa — o sistema deve informar claramente o erro em português e permitir nova tentativa.

## Requisitos *(obrigatório)*

### Requisitos Funcionais

- **FR-001**: O sistema DEVE disponibilizar uma tela de cadastro pública em `/cadastro` com os campos: nome (obrigatório), e-mail (obrigatório), senha (obrigatória), curso (obrigatório) e telefone/WhatsApp (opcional).
- **FR-002**: O sistema DEVE obter dinamicamente a lista de cursos do Campus Cajazeiras para seleção no cadastro, sem fixar cursos estaticamente na interface, tratando explicitamente os estados de carregamento, erro e lista vazia.
- **FR-003**: O sistema DEVE validar no cadastro que o e-mail pertence ao domínio `@academico.ifpb.edu.br` (sem distinção entre maiúsculas e minúsculas), rejeitando e-mails fora desse domínio com mensagem de erro clara em português.
- **FR-004**: O sistema DEVE validar e respeitar as regras dos demais campos de cadastro: nome obrigatório com até 100 caracteres, senha obrigatória com 6 a 72 caracteres, curso obrigatório escolhido da lista oficial e telefone opcional contendo, quando preenchido, entre 8 e 20 caracteres compostos apenas por números, espaços, parênteses, hífen ou sinal de mais.
- **FR-005**: O sistema DEVE informar mensagem de erro clara em português quando o e-mail informado no cadastro já estiver associado a uma conta existente, bem como exibir mensagens específicas por campo quando houver dados inválidos.
- **FR-006**: Ao concluir um cadastro válido, o sistema DEVE iniciar imediatamente a sessão autenticada do estudante recém-cadastrado, sem exigir uma etapa adicional de login.
- **FR-007**: O sistema DEVE disponibilizar uma tela de login pública em `/login` exigindo e-mail e senha preenchidos.
- **FR-008**: Ao submeter credenciais incorretas no login, o sistema DEVE recusar o acesso e exibir mensagem clara em português informando que e-mail ou senha estão incorretos.
- **FR-009**: Tanto no login quanto no cadastro, o sistema DEVE indicar estado de carregamento durante o envio, impedir submissões duplicadas e exibir mensagem clara em português em caso de falha.
- **FR-010**: O sistema DEVE proteger todas as rotas da área de estudante (`/`, `/vendas`, `/doacoes`, `/anuncios/novo`, `/anuncios/:id`, `/anuncios/:id/editar`, `/perfil`, `/perfil/editar`, `/usuarios/:id`), redirecionando visitantes sem sessão ativa para `/login`.
- **FR-011**: Na Etapa 1, o sistema DEVE manter `/admin/login` como rota pública exibindo uma tela reservada informando que o acesso administrativo estará disponível na Etapa 2, e DEVE redirecionar automaticamente para `/admin/login` qualquer acesso sem sessão a endereços iniciados por `/admin` (como `/admin` e `/admin/*`).
- **FR-012**: Após login bem-sucedido, o sistema DEVE direcionar o estudante para a página protegida originalmente solicitada (incluindo seus parâmetros de busca, quando aplicável) ou para `/vendas` quando não houver destino anterior; após cadastro bem-sucedido, DEVE direcionar para `/vendas`; e se um estudante já autenticado acessar `/login` ou `/cadastro`, o sistema DEVE redirecioná-lo automaticamente para `/vendas`.
- **FR-013**: O sistema DEVE manter a sessão do estudante entre recarregamentos da página, validando e restaurando os dados do usuário autenticado ao carregar a aplicação (com estado de carregamento durante a verificação e redirecionamento para `/login` se a sessão estiver ausente, inválida ou expirada).
- **FR-014**: O sistema DEVE permitir que o estudante autenticado encerre sua sessão (logout) a qualquer momento, removendo a sessão persistida, limpando os dados do usuário autenticado e redirecionando para `/login`.
- **FR-015**: Se a sessão de 24 horas expirar ou se tornar inválida durante o uso ativo de uma tela autenticada, o sistema DEVE encerrar a sessão imediatamente (removendo os dados persistidos), redirecionar para `/login` preservando o endereço atual para retorno após novo login e exibir aviso claro em português informando que a sessão expirou.
- **FR-016**: Toda a interface, rótulos, validações e mensagens de erro ou orientação relacionadas à autenticação e ao cadastro DEVEM estar em português.

### Entidades Principais

- **Estudante (Usuário Autenticado)**: Pessoa vinculada ao Campus Cajazeiras do IFPB que possui conta no marketplace. Atributos relevantes neste requisito: identificador único, nome (até 100 caracteres), e-mail institucional único (`@academico.ifpb.edu.br`), curso vinculado, telefone/WhatsApp opcional, foto de perfil opcional e papel no sistema (nesta etapa, exclusivamente `estudante`).
- **Curso**: Curso oferecido pelo Campus Cajazeiras do IFPB, disponibilizado dinamicamente pela plataforma para associação obrigatória ao cadastro do estudante. Atributos relevantes: identificador único e nome.
- **Sessão Autenticada**: Vínculo temporário que comprova a identidade do estudante autenticado na plataforma, contendo a credencial de acesso, a data/hora de expiração (24 horas por padrão) e os dados do estudante autenticado.

## Critérios de Sucesso *(obrigatório)*

### Resultados Mensuráveis

- **SC-001**: 100% das tentativas de cadastro com e-mail fora do domínio `@academico.ifpb.edu.br` são bloqueadas com mensagem de erro compreensível em português antes da criação da conta.
- **SC-002**: Estudantes com dados válidos conseguem concluir o cadastro e chegar à área autenticada em menos de 2 minutos, sem precisar realizar login separado após o cadastro.
- **SC-003**: 100% das tentativas de acesso direto a qualquer rota protegida de estudante sem sessão ativa redirecionam o visitante para `/login` sem exibir informações de anúncios ou perfis.
- **SC-004**: 100% dos estudantes autenticados com sessão válida mantêm o acesso e seus dados restaurados após recarregar a página, sem necessidade de informar credenciais novamente durante a validade da sessão.
- **SC-005**: 100% das ações de logout impedem o acesso subsequente às telas protegidas (inclusive após recarregamento), exigindo nova autenticação para voltar à plataforma.
- **SC-006**: 100% das falhas de validação, credenciais incorretas, e-mail duplicado ou indisponibilidade na carga de cursos apresentam mensagem clara em português indicando o motivo ou a ação corretiva ao usuário.

## Premissas e Limites de Escopo

- **Escopo da Etapa 1**: Apenas o perfil `estudante` possui cadastro e login funcionais nesta etapa; funcionalidades administrativas e autenticação de administrador pertencem à Etapa 2, mantendo-se na Etapa 1 apenas a proteção de redirecionamento de `/admin/*` para a tela pública reservada `/admin/login`.
- **Ausência de recuperação de senha**: Os documentos do projeto não preveem fluxo de "esqueci minha senha", redefinição de senha ou verificação de e-mail por link/código nesta etapa; esses fluxos estão fora do escopo do RF01.
- **Ausência de encerramento remoto de sessão**: O encerramento de sessão (logout) ocorre no lado do cliente removendo a sessão mantida localmente, pois a expiração no servidor é controlada pelo prazo padrão de 24 horas.
- **Validação de campos no login**: Diferentemente do cadastro, o login exige apenas preenchimento de e-mail e senha (sem restringir previamente o formato além de campos preenchidos), cabendo à autenticação validar a existência e correspondência das credenciais.
- **Acesso à tela "Página não encontrada"**: Endereços desconhecidos (fora das rotas previstas no sistema) exibem a tela "Página não encontrada" para qualquer usuário, conforme o mapa de rotas da Etapa 1.
- **Logout imediato**: Salvo solicitação contrária, acionar a opção de sair encerra a sessão imediatamente, sem janela extra de confirmação.
- **Sem campo de confirmação de senha**: Os documentos especificam apenas os campos nome, e-mail, senha, curso e telefone/WhatsApp (opcional); assume-se que não há campo obrigatório de confirmação de senha, salvo decisão contrária.
