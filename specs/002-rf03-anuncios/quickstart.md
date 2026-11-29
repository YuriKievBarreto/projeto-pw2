# Guia de Validação (Quickstart): RF03 – Anúncios

**Feature**: `002-rf03-anuncios` | **Referências**: [spec.md](spec.md), [data-model.md](data-model.md), [contracts/rf03-api.md](contracts/rf03-api.md)

## 1. Pré-requisitos

1. Fundação do **RF01** configurada e funcional (login, cadastro, restauração de sessão e rotas protegidas).
2. **API do professor** em execução em `http://localhost:8080` com a migração `V1__schema.sql`, o serviço de armazenamento de fotos ativo e as **categorias da equipe** cadastradas no script SQL de carga (conforme `docs/etapa-1.md` e `docs/backend.md`).
3. Arquivo `.env.local` configurado na raiz (`VITE_API_URL=http://localhost:8080` ou `/api` se proxy estiver ativo).
4. **Duas contas de estudante** (`estudanteA@academico.ifpb.edu.br` e `estudanteB@academico.ifpb.edu.br`) disponíveis para validar cenários de dono e não-dono.

## 2. Comandos de Execução e Verificação Técnica

```bash
# Subir aplicação frontend em desenvolvimento (http://localhost:5173)
npm run dev

# Subir Storybook local para validar os componentes novos e reutilizados (http://localhost:6006)
npm run storybook

# Validar tipagem TypeScript em modo estrito e build de produção
npm run typecheck
npm run build
```

*(Nota: testes automatizados unitários e E2E pertencem à Etapa 2 conforme a constituição.)*

## 3. Verificação das 5 Pendências Contratuais contra a API Local

Antes de dar o RF03 como concluído, inspecionar no **DevTools → Network** os requests reais contra a API local:

1. **Pendência 1 (Corpo multipart no `POST` e `PUT`)**:
   - Enviar `POST /anuncios` para venda (com preço decimal, ex.: `45.50`) e para doação (sem `preco`).
   - Confirmar que o servidor aceita `FormData` com `201 Created` e grava corretamente preço, categoria e estado de conservação.
2. **Pendência 2 (Remoção de fotos e escolha da capa no `PUT`)**:
   - Em `PUT /anuncios/{id}`, testar: (a) remover uma foto existente mantendo outra; (b) substituir todas as fotos antigas por novas; (c) trocar a capa para uma foto mantida (`capaId`) e para uma foto nova (`capaIndice`).
   - Confirmar que a ordem e a capa retornadas em `AnuncioDetalhe` correspondem ao esperado.
3. **Pendência 3 (Identificador do anunciante no detalhe)**:
   - Inspecionar o JSON de `GET /anuncios/{id}`, `POST /anuncios`, `PUT /anuncios/{id}` e `PATCH /anuncios/{id}/estado` e confirmar que `anunciante.id` está presente e coincide com `usuario.id` da sessão.
4. **Pendência 4 (Respostas de erro `400`, `403`, `404`, `413`)**:
   - Provocar dados inválidos (`400`), tentativa de edição/alteração de estado por outro usuário (`403`), acesso a ID inexistente (`404`) e arquivo acima de 5 MB (`413`), confirmando que `normalizarErroApi` exibe mensagens claras em português.
5. **Pendência 5 (Limites reais de fotos e textos)**:
   - Testar envio no limite máximo (`100` chars em título, `2000` em descrição, `200` em local de entrega, `10` fotos próximas de `5 MB` em JPEG/PNG/WebP) e strings só com espaços.

## 4. Cenários de Validação Ponta a Ponta (HU1–HU4)

### Cenário A — Criação de Anúncio de Venda e de Doação (`HU1`, `FR-002` a `FR-006`)
1. Autenticado como `estudanteA`, clicar em **Novo anúncio** (`/anuncios/novo`).
   - **Esperado**: Exibe carregamento enquanto busca `GET /categorias` e `GET /estados-conservacao`; os seletores exibem apenas opções vindas da API.
2. Selecionar modalidade **Doação** e observar o formulário.
   - **Esperado**: O campo **Preço** fica oculto e não é exigido ao publicar.
3. Alternar para **Venda**, digitar preço `0` ou negativo, tentar enviar sem fotos ou com foto inválida (> 5 MB ou formato não aceito).
   - **Esperado**: Envio é bloqueado antes de chamar a API com mensagens de erro claras em português por campo, preservando os demais dados digitados.
4. Selecionar de 1 a 10 fotos válidas (JPEG, PNG ou WebP), visualizar as miniaturas, remover a foto marcada como capa e escolher outra capa entre as restantes.
   - **Esperado**: Ao remover a capa, a primeira foto restante assume automaticamente como capa; ao escolher outra capa, a marcação visual muda imediatamente.
5. Preencher todos os campos válidos para uma **Venda** e confirmar publicação.
   - **Esperado**: Botão mostra estado de carregamento impedindo cliques repetidos; anúncio é publicado imediatamente como `Ativo` e o navegador direciona para `/anuncios/:id`.

### Cenário B — Detalhe do Anúncio: Dono vs. Outro Estudante e Erros (`HU2`, `FR-007` a `FR-010`, `FR-015`)
1. Ainda autenticado como `estudanteA` (dono) em `/anuncios/:id`:
   - **Esperado**: Exibe galeria com capa selecionada, dados completos (preço visível em venda; oculto em doação), link para `/usuarios/:id` do anunciante, botão **Editar anúncio** e seletor de **Alterar estado**. Os botões **"Tenho interesse"** e **"Negociar"** permanecem **ocultos** para o dono.
2. Autenticar como `estudanteB` (não-dono) e abrir o mesmo `/anuncios/:id`:
   - **Esperado**: Os controles de edição e alteração de estado **não** aparecem; os botões **"Tenho interesse"** e **"Negociar"** aparecem **desabilitados** com indicação de disponibilidade em etapa futura.
3. Acessar `/anuncios/999999` (inexistente) e `/anuncios/abc` (inválido):
   - **Esperado**: Exibe tela dedicada **"Anúncio não encontrado"** com links para `/vendas` e `/doacoes` (sem botão de "Tentar novamente" de erro de rede).
4. Parar temporariamente a API local e abrir `/anuncios/1`:
   - **Esperado**: Exibe mensagem de erro de conexão com botão **Tentar novamente** (diferenciado da tela de "Anúncio não encontrado").
5. Simular falha de carregamento de imagem (ex.: URL expirada após 1 hora ou URL inválida):
   - **Esperado**: A galeria mantém o layout íntegro com fallback amigável em português e opção de recarregar o anúncio.

### Cenário C — Alteração de Estado e Visualização de Anúncio Não Ativo (`HU4`, `HU2`, `FR-009`, `FR-014`)
1. Como `estudanteA` (dono) em `/anuncios/:id` de uma **Venda**, verificar as opções disponíveis (`Ativo`, `Pausado`, `Reservado`, `Vendido`) e alterar para `Reservado`, depois `Vendido`, e depois voltar para `Ativo`.
   - **Esperado**: Não aparece `Concluído`; todas as transições livres entre os 4 estados funcionam com carregamento e atualização imediata.
2. Repetir com anúncio de **Doação**:
   - **Esperado**: Aparecem apenas `Ativo`, `Pausado`, `Reservado` e `Concluído` (nunca `Vendido`), com alternância livre inclusive após `Concluído`.
3. Deixar o anúncio em `Pausado` ou `Vendido` e acessá-lo em `/anuncios/:id` como `estudanteB` (não-dono):
   - **Esperado**: O detalhe é exibido normalmente com selo e aviso claro de que o anúncio não está ativo/disponível no momento.

### Cenário D — Edição e Proteção de Autoria (`HU3`, `FR-011` a `FR-013`)
1. Como `estudanteA` (dono), clicar em **Editar anúncio** (`/anuncios/:id/editar`):
   - **Esperado**: Pré-carrega campos e fotos atuais; campo de **Modalidade** aparece como **somente leitura** (não editável); não há botões de reordenação manual das fotos.
2. Remover uma foto existente, adicionar uma nova foto válida, trocar a foto de capa e atualizar título/preço, e salvar.
   - **Esperado**: Direciona para `/anuncios/:id` refletindo os novos dados, com fotos mantidas seguidas da nova foto e a capa escolhida.
3. Autenticado como `estudanteB` (não-dono), digitar `/anuncios/:id/editar` na barra do navegador:
   - **Esperado**: O formulário de edição **não** é exibido; aparece tela/mensagem clara de acesso negado informando que apenas o anunciante pode editar, com link para voltar a `/anuncios/:id`.

### Cenário E — Storybook Local (`Princípio II`)
1. Executar `npm run storybook` e abrir os stories sob `UI/`.
2. **Esperado**: Os 5 componentes do RF01 permanecem íntegros e os 4 novos componentes do RF03 (`TextAreaField`, `StatusBadge`, `PhotoManager`, `PhotoGallery`) exibem todas as variantes e estados sem chamadas à API nem dependência de Redux.
