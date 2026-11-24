# Marketplace IFPB Cajazeiras: Requisitos (trecho da etapa 1)

> Trecho do requisitos.md do professor. As rotas, os perfis e os requisitos das etapas 2 e 3 foram removidos de propósito, para que esta pasta descreva só o que a etapa 1 entrega. O arquivo completo está no repositório do backend. Recopiar quando a etapa 2 chegar.

## Visão geral

Aplicação web (somente frontend, em React) para estudantes do Campus Cajazeiras do IFPB anunciarem itens para venda ou doação e negociarem por chat interno. O backend é fornecido pelo professor e está disponível desde a primeira etapa.

- **Público:** exclusivamente estudantes do Campus Cajazeiras, com e-mail `@academico.ifpb.edu.br`.
- **Modalidades:** venda e doação. Não há trocas nem pagamento pela plataforma; a negociação acontece no chat e a entrega, presencialmente.
- **Categorias:** decididas pelos alunos. Cada equipe define as suas categorias, o que diferencia os projetos entre si. As categorias vêm da API.
- **Etapas:** o projeto tem 3 etapas cumulativas. Este documento cobre só a etapa 1; os requisitos já entregues devem continuar funcionando nas etapas seguintes.

## Perfis e permissões (etapa 1)

O visitante é quem ainda não está autenticado: ele só pode se cadastrar e fazer login, e nenhuma outra tela é acessível sem autenticação.

| Ação | Visitante | Estudante |
| --- | --- | --- |
| Cadastrar-se pelo sistema | Sim | — |
| Fazer login | Sim | — |
| Ver anúncios, buscar e filtrar | Não | Sim |
| Criar e editar os próprios anúncios | Não | Sim |
| Alterar o estado dos próprios anúncios | Não | Sim |

## Rotas (etapa 1)

| Rota | Tela | Perfil | Requisito |
| --- | --- | --- | --- |
| `/login` | Login do estudante | Visitante | RF01 |
| `/cadastro` | Cadastro | Visitante | RF01 |
| `/` | Redireciona para `/vendas` | Estudante | RF04 |
| `/vendas` | Busca de itens à venda | Estudante | RF04 |
| `/doacoes` | Busca de itens em doação | Estudante | RF04 |
| `/anuncios/novo` | Criação de anúncio | Estudante | RF03 |
| `/anuncios/:id` | Detalhe do anúncio | Estudante | RF03 |
| `/anuncios/:id/editar` | Edição do anúncio (só o dono) | Estudante | RF03 |
| `/perfil` | Próprio perfil, com todos os seus anúncios | Estudante | RF02 |
| `/perfil/editar` | Edição dos próprios dados e da foto | Estudante | RF02 |
| `/usuarios/:id` | Perfil de outro estudante | Estudante | RF02 |
| `*` | Página não encontrada | Todos | — |

## Requisitos funcionais

Os requisitos da etapa 1 estão em [etapa-1.md](etapa-1.md): RF01 Autenticação e cadastro, RF02 Perfil, RF03 Anúncios e RF04 Busca e listagem.

## Requisitos técnicos

A stack e os requisitos técnicos obrigatórios da etapa 1 estão em [etapa-1.md](etapa-1.md).

- **Backend:** API REST fornecida pelo professor, que cada equipe roda na própria máquina. As decisões do backend estão em [backend.md](backend.md) e o contrato da API, em open-api.json.