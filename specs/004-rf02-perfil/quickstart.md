# Guia de Validação Manual: RF02 – Perfil (Itens 1 a 3)

**Feature**: `004-rf02-perfil` | **Date**: 2026-11-30  
**Referências**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md), [contracts/rf02-api.md](contracts/rf02-api.md)

---

## 1. Pré-requisitos e Comandos

1. Backend oficial rodando localmente em `http://localhost:8080` com massa de dados de teste (cursos, pelo menos 2 estudantes e anúncios em múltiplos estados: `ativo`, `pausado`, `reservado`, `vendido` e `concluido`).
2. Na raiz do projeto frontend:
   - Desenvolvimento: `npm run dev`
   - Verificação de tipos strict: `npm run typecheck`
   - Build de produção: `npm run build`
   - Storybook local: `npm run storybook` e `npm run build-storybook`

---

## 2. Verificação das 6 Pendências Contratuais contra a API Local

Antes de concluir a entrega do RF02, validar no Network/DevTools ou Swagger (`http://localhost:8080/swagger-ui.html`):

1. **`PUT /usuarios/eu`**: confirmar aceitação de `{ nome, cursoId, telefone }` e remoção do telefone quando `telefone` for `null` (ou `""`), além da rejeição caso tente alterar `email`.
2. **`PUT /usuarios/eu/foto`**: confirmar envio `multipart/form-data` com campo `foto`, formatos `JPEG`/`PNG`/`WebP` e rejeição HTTP `413` acima de `5 MB`.
3. **Retorno dos `PUT`s**: confirmar que tanto `PUT /usuarios/eu` quanto `PUT /usuarios/eu/foto` devolvem `UsuarioLogado` completo (`id`, `nome`, `email`, `curso`, `telefone`, `fotoUrl`, `papel`), permitindo atualizar `auth.usuario` sem `GET` extra.
4. **`GET /usuarios/{id}/anuncios`**: confirmar que aceita `pagina` e `tamanho=10`, devolve `{ itens, pagina, tamanho, total, totalPaginas }` com todos os campos do `AnuncioResumo`, e **devolve apenas anúncios `ativos` quando solicitado por outro estudante** (se devolver inativos para terceiros, registrar como pendência do backend sem mascarar no cliente).
5. **ID inexistente em `GET /usuarios/{id}` e `GET /usuarios/{id}/anuncios`**: confirmar status `404` para ID numérico que não existe.
6. **Formato real das respostas de erro**: confirmar que `400`, `404`, `413` e `500` trazem `{ mensagem, campos }` compatível com `normalizarErroApi`.

---

## 3. Roteiro de Validação Funcional e Riscos Técnicos

### Cenário A — Navegação e Próprio Perfil (`/perfil`)
1. Autenticado como estudante, verificar que o menu superior em `StudentShell` exibe o link **Perfil** e que a saudação `Olá, <nome>` permanece apenas informativa (sem link).
2. Clicar em **Perfil** (`/perfil`): confirmar que dispara carga fresca (`GET /usuarios/eu` e `GET /usuarios/{id}/anuncios?pagina=1&tamanho=10`).
3. Conferir exibição de foto (ou avatar com iniciais quando ausente), nome, e-mail institucional em somente leitura, nome do curso e telefone (ou `"Não informado"` quando ausente).
4. Conferir que **todos** os próprios anúncios (ativos, pausados, reservados, vendidos e concluídos) aparecem ordenados pelos mais recentes primeiro, cada cartão exibindo o badge de estado do anúncio e abrindo `/anuncios/:id` ao clicar.
5. Com mais de 10 anúncios, verificar paginação tradicional de 10 itens por página sem seletor de tamanho e sem alterar a URL; sem anúncios, verificar mensagem convidando a publicar com link para `/anuncios/novo`.

### Cenário B — Perfil de Outro Estudante (`/usuarios/:id`) e Redirecionamentos
1. Abrir um anúncio de outro estudante em `/anuncios/:id` e clicar no link para o perfil do anunciante (`/usuarios/:id`).
2. Confirmar exibição de foto/iniciais, nome, curso e telefone/WhatsApp (ou `"Não informado"`), **sem** exibir e-mail institucional nem botão `"Editar perfil"`.
3. Confirmar que apenas os anúncios ativos retornados pela API são exibidos (sem badge de estado), que clicar em um item abre `/anuncios/:id`, e que quando não há anúncios ativos aparece `"Este estudante não possui anúncios ativos no momento"` sem atalho de criação.
4. Abrir um anúncio próprio e clicar no link do anunciante (`/usuarios/{meuId}`): confirmar redirecionamento automático para `/perfil` com `replace` no histórico, **só após sessão restaurada**, recarregando dados novos em `/perfil` (Riscos 2 e 3).
5. Abrir `/usuarios/abc` ou `/usuarios/0` (ID inválido): confirmar tela `"Estudante não encontrado"` com atalho para `/vendas` **sem nenhuma chamada à API** no DevTools.
6. Abrir `/usuarios/999999` (ID inexistente): confirmar tela `"Estudante não encontrado"` quando a API responder `404`.
7. Simular API offline/erro `500`: confirmar banner de erro com botão `"Tentar novamente"` em vez de `"Estudante não encontrado"` ou estado vazio (Risco 8).
8. Alternar rapidamente entre perfis com throttling de rede: confirmar que respostas lentas anteriores são descartadas sem sobrescrever o perfil atual (Risco 1).

### Cenário C — Edição dos Próprios Dados (`/perfil/editar`)
1. Em `/perfil`, clicar em `"Editar perfil"` (`/perfil/editar`). Verificar campos pré-preenchidos, e-mail somente leitura, cursos carregados dinamicamente via `GET /cursos` e botão/link `"Cancelar"` retornando para `/perfil`.
2. Tentar salvar nome vazio, > 100 caracteres ou telefone inválido: verificar bloqueio e mensagens em português preservando os dados digitados.
3. Alterar nome, curso e telefone (ou apagar todo o telefone para removê-lo) e salvar: confirmar estado de carregamento, atualização imediata de `Olá, <novoNome>` no cabeçalho sem novo login e redirecionamento automático para `/perfil` exibindo os dados atualizados (e `"Não informado"` se o telefone foi removido).

### Cenário D — Envio ou Troca da Foto de Perfil (`/perfil/editar`)
1. Na seção independente de foto de `/perfil/editar`, tentar selecionar arquivo não suportado (ex.: `.gif` ou `.pdf`) ou imagem `> 5 MB`: confirmar erro claro em português mantendo foto atual, pré-visualização anterior e formulário de dados intactos.
2. Selecionar imagem `JPEG`, `PNG` ou `WebP` válida (`<= 5 MB`): confirmar pré-visualização no avatar sem enviar automaticamente.
3. Simular falha de rede / erro `413` ao clicar no botão de envio da foto: confirmar mensagem de erro mantendo pré-visualização e alterações não salvas do formulário (Risco 5).
4. Enviar foto válida com sucesso: confirmar permanência em `/perfil/editar`, mensagem de confirmação, foto atualizada no perfil e liberação da URL temporária de pré-visualização (`revokeObjectURL`, Risco 4).
5. Simular imagem quebrada (`onError`) no `Avatar`: confirmar fallback automático para as iniciais do nome calculadas por `obterIniciaisNome` (Riscos 6 e 7).

### Cenário E — Sessão Expirada (`401`) e Storybook
1. Remover/invalidar token no backend ou armazenamento e abrir `/perfil` ou salvar em `/perfil/editar`: confirmar redirecionamento pelo fluxo de `401` do `apiClient` para `/login` preservando destino, sem banner enganoso (Risco 9).
2. Abrir `npm run storybook` e validar as stories de `Avatar` (com foto, sem foto com iniciais variadas/acentuadas, foto quebrada), `ProfilePhotoPicker` (sem foto, com foto, pré-visualização, enviando, sucesso, erro) e variação de `AnuncioCard` com badge de estado.
