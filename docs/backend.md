# Backend — decisões (trecho da etapa 1)

> Trecho do backend.md do professor, com as seções das etapas 2 e 3 e a infraestrutura removidas de propósito. O arquivo completo está no repositório do backend. Recopiar quando a etapa 2 chegar.

## Base

| Decisão | Escolha |
| --- | --- |
| Endereço local da API | http://localhost:8080 |
| Documentação da API | Swagger (OpenAPI), em `/swagger-ui.html`; contrato salvo em docs/open-api.json |
| Token | JWT com expiração (24 horas por padrão), enviado no header `Authorization: Bearer <token>` |
| Perfis | Estudantes e administradores ficam na mesma tabela de usuários, com um campo de papel (`estudante` ou `administrador`). Nesta etapa só o estudante é usado. |

## Dados

- **Estado de conservação:** lista fixa de valores, guardada como enum: `novo`, `seminovo` e `usado`.
- **Contato:** telefone/WhatsApp, opcional no cadastro.
- **Categorias:** nome e `slug`. O `slug` é o identificador usado na URL e no filtro da busca (`?categoria=<slug>`): minúsculas, sem acentos e com hífen no lugar de espaços. As categorias vêm da API.
- **Cursos:** carregados pelo backend e fornecidos pela API.

## Fotos

- Fotos de anúncios e de perfil ficam em um serviço de armazenamento do backend.
- As respostas da API trazem URLs assinadas para as fotos, prontas para usar em `<img>`. Essas URLs expiram em 1 hora.
- O frontend envia as fotos para a própria API (multipart), que as grava no armazenamento.

## Paginação

- Toda listagem aceita `pagina` (a partir de 1) e `tamanho`.
- Valores aceitos para `tamanho`: 5, 10, 25 e 50. Padrão: 10.
- Formato da resposta: `{ itens, pagina, tamanho, total, totalPaginas }`.

## O que a API oferece nesta etapa

| Área | Necessidade | Requisito |
| --- | --- | --- |
| Autenticação | Cadastro com validação do domínio `@academico.ifpb.edu.br`, login de estudante, lista de cursos | RF01 |
| Perfil | Ver perfil próprio e de outros, editar dados, enviar foto | RF02 |
| Anúncios | Criar e editar com 1 a 10 fotos e foto de capa, alterar estado, detalhe | RF03 |
| Busca | Filtros por modalidade, categoria e faixa de preço; `ordem` (`data` ou `preco`) e `direcao` (`asc` ou `desc`); paginação | RF04 |