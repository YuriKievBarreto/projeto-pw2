<!--
Sync Impact Report (material temporário para revisão humana; remover antes do commit)
- Version change: (template inicial) -> 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] -> I. Natureza Frontend-Only do Projeto
  - [PRINCIPLE_2_NAME] -> II. Stack Obrigatória e UI Própria
  - [PRINCIPLE_3_NAME] -> III. Gestão de Estado e Chamadas à API
  - [PRINCIPLE_4_NAME] -> IV. Backend como Contrato
  - [PRINCIPLE_5_NAME] -> V. Controle de Acesso e Rotas
- Added sections:
  - Escopo por Etapa (substituindo [SECTION_2_NAME])
  - Padrões de Qualidade (substituindo [SECTION_3_NAME])
  - Governança (preenchendo Governance com procedimento de emenda, versionamento e revisão)
- Removed sections: Nenhuma
- Follow-up TODOs: Nenhum
-->

# Constituição do Projeto: Marketplace IFPB Cajazeiras

## Princípios Fundamentais

### I. Natureza Frontend-Only do Projeto

- A aplicação DEVE ser construída exclusivamente como frontend web em React para estudantes
  do Campus Cajazeiras do IFPB anunciarem itens para venda ou doação e negociarem via chat
  interno.
- O backend (API REST e servidor WebSocket/STOMP) é fornecido pelo professor e NÃO DEVE
  fazer parte deste repositório nem receber modificações de código-fonte neste projeto.

**Justificativa**: Delimitar o escopo estritamente ao cliente web garante foco nos requisitos
de interface, arquitetura frontend e integração contratual com o backend oficial da disciplina.

### II. Stack Obrigatória e UI Própria

- A aplicação DEVE utilizar React com TypeScript.
- Todas as rotas da aplicação DEVEM ser gerenciadas com React Router.
- O estado global DEVE ser gerenciado com Redux utilizando thunks para operações assíncronas.
- A interface DEVE adotar UI própria: todos os componentes de interface DEVEM ser criados pela
  equipe, e bibliotecas de componentes prontas NÃO DEVEM ser utilizadas.
- Todo componente de UI DEVE estar documentado no Storybook, executando localmente.

**Justificativa**: A padronização de stack assegura alinhamento com os critérios avaliativos
da disciplina, domínio completo sobre acessibilidade/estilização e catálogo vivo de componentes.

### III. Gestão de Estado e Chamadas à API

- Apenas o estado global DEVE residir na store do Redux; a especificação de cada requisito
  DEVE definir explicitamente quais dados são globais.
- Chamadas à API que leem ou alteram estado global DEVEM partir de thunks do Redux, com
  tratamento explícito dos estados de carregamento e erro.
- Chamadas à API que não afetam o estado global DEVEM permanecer no escopo da própria página
  (por exemplo, encapsuladas em hooks locais como `usePerfil(id)`).
- Valores de formulários, pré-visualização de fotos e dados exibidos exclusivamente por uma
  única página DEVEM permanecer em estado local.
- Filtros, ordenação e paginação de buscas DEVEM residir na query string da URL para que o
  estado da busca possa ser compartilhado e restaurado.

**Justificativa**: Separar estado global, local e de URL evita acoplamento desnecessário na
store, reduz re-renderizações e garante navegabilidade compartilhável nas telas de busca.

### IV. Backend como Contrato

- A aplicação DEVE consumir a API estritamente conforme a documentação oficial fornecida pelo
  professor; nenhum endpoint, campo ou valor PODE ser inventado pelo frontend.
- Listas de domínio servidas pelo backend, como cursos e estados de conservação, DEVEM ser
  obtidas dinamicamente da API e NÃO DEVEM ser fixadas (hardcoded) no frontend.
- Cada equipe DEVE executar a API localmente e definir suas categorias editando apenas o
  script SQL de carga fornecido para o ambiente local.

**Justificativa**: Tratar o backend como contrato imutável evita divergências na integração,
elimina mocks desconectados da realidade e mantém o cliente resiliente a mudanças de dados.

### V. Controle de Acesso e Rotas

- O sistema DEVE reconhecer três perfis de acesso: visitante, estudante e administrador.
- As rotas de estudante e as rotas de administrador DEVEM ser separadas.
- Todas as rotas DEVEM exigir sessão autenticada, exceto `/login`, `/cadastro` e `/admin/login`.
- Sem sessão válida, rotas de estudante DEVEM redirecionar para `/login` e rotas sob `/admin`
  DEVEM redirecionar para `/admin/login`.
- A sessão autenticada (token) DEVE ser persistida entre recarregamentos da página.
- O fluxo de cadastro DEVE aceitar apenas e-mails do domínio `@academico.ifpb.edu.br`,
  exibindo mensagem de erro clara quando o domínio for inválido.

**Justificativa**: Garantir isolamento entre áreas pública, estudantil e administrativa protege
fluxos restritos e restringe o cadastro à comunidade acadêmica do IFPB.

## Escopo por Etapa

- O projeto DEVE evoluir em 3 etapas cumulativas; requisitos entregues em etapas anteriores
  DEVEM continuar funcionando sem regressão nas entregas seguintes.
- **Etapa 1 (atual)**: RF01 Autenticação e cadastro, RF02 Perfil (itens 1 a 3), RF03 Anúncios
  e RF04 Busca e listagem.
- **Etapa 2 (futura)**: service worker (cache e notificações), lista de interesse,
  administração e testes unitários e e2e.
- **Etapa 3 (futura)**: microfrontends com Module Federation, chat com WebSockets/STOMP e
  ranking de mais desejados.
- Funcionalidades das etapas futuras NÃO DEVEM ser implementadas na etapa atual, mas as
  decisões arquiteturais NÃO DEVEM impedir nem dificultar sua adoção futura.

## Padrões de Qualidade

- O TypeScript DEVE operar em modo estrito (`strict`), e o uso de `any` NÃO DEVE ocorrer sem
  justificativa explícita e documentada.
- Toda tela que consulta a API DEVE tratar explicitamente os estados de carregamento, erro e
  lista vazia.
- Os componentes de UI DEVEM ser pequenos, reutilizáveis e livres de lógica de acesso à API
  embutida.
- Toda a interface e todas as mensagens exibidas ao usuário DEVEM estar em português.

## Governança

- Esta constituição prevalece sobre todas as especificações (`spec.md`), planos (`plan.md`),
  tarefas (`tasks.md`) e demais práticas do projeto.
- Qualquer alteração nesta constituição DEVE ser justificada por escrito, registrada com
  atualização de versão e data de emenda, e acompanhada de análise de impacto nos artefatos
  dependentes.
- O versionamento segue SemVer (`MAJOR.MINOR.PATCH`):
  - **MAJOR**: remoção ou redefinição incompatível de princípios ou regras de governança.
  - **MINOR**: adição de novo princípio/seção ou expansão material de diretrizes.
  - **PATCH**: esclarecimentos, ajustes de redação ou correções sem mudança semântica.
- Toda especificação, plano técnico, lista de tarefas e revisão de código DEVE verificar
  conformidade explícita com os princípios, o escopo da etapa vigente e os padrões de qualidade
  desta constituição.

**Version**: 1.0.0 | **Ratified**: 2026-11-24 | **Last Amended**: 2026-11-24
