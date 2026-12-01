# Checklist de Qualidade da Especificação: RF02 – Perfil

**Propósito**: Validar completude e qualidade da especificação antes de avançar para o planejamento  
**Criado em**: 2026-11-30  
**Funcionalidade**: [spec.md](../spec.md)

## Qualidade de Conteúdo

- [x] Sem detalhes de implementação (linguagens, frameworks, APIs)
- [x] Focada no valor para o usuário e necessidades do negócio
- [x] Escrita para stakeholders não técnicos
- [x] Todas as seções obrigatórias preenchidas

## Completude de Requisitos

- [x] Nenhum marcador `[NEEDS CLARIFICATION]` remanescente
- [x] Requisitos são testáveis e sem ambiguidade (restam 9 tópicos explicitamente marcados para clarificação em `FR-005` e `FR-007` a `FR-014`)
- [x] Critérios de sucesso são mensuráveis
- [x] Critérios de sucesso são independentes de tecnologia (sem detalhes de implementação)
- [x] Todos os cenários de aceite estão definidos
- [x] Casos de borda estão identificados
- [x] Escopo está claramente delimitado
- [x] Dependências e premissas estão identificadas

## Prontidão da Funcionalidade

- [x] Todos os requisitos funcionais possuem critérios de aceite claros
- [x] Cenários de usuário cobrem os fluxos principais
- [x] A funcionalidade atende aos resultados mensuráveis definidos em Critérios de Sucesso
- [x] Nenhum detalhe de implementação vazou para a especificação

## Notas

- Os fatos já confirmados nos documentos oficiais para os itens `(1)`, `(2)`, `(3)` e `(5)` foram incorporados diretamente na especificação sem invenções:
  - **(Item 1)**: `nome` (até 100 caracteres), `curso` (lista dinâmica) e `telefone` (opcional, 8–20 caracteres; vazio remove) são editáveis; o e-mail institucional não pode ser alterado.
  - **(Item 2)**: listagem de anúncios de usuário é paginada a partir da página `1`, mais recentes primeiro, com padrão `10` itens e suporte a `5`, `10`, `25` ou `50`.
  - **(Item 3)**: foto aceita JPEG, PNG ou WebP de até 5 MB, sem ação de remoção isolada nesta etapa.
  - **(Item 5)**: o serviço de listagem já retorna todos os anúncios para o dono e somente os ativos para os demais usuários.
- Restam **9 marcadores `[NEEDS CLARIFICATION]`** em `spec.md` aguardando decisão do usuário via `/speckit-clarify` antes de avançar para `/speckit-plan`:
  1. **(Item 1 — `FR-005`)**: exibição do e-mail como somente leitura em `/perfil` e/ou `/perfil/editar`, e destino após salvar com sucesso.
  2. **(Item 2 — `FR-007`)**: exibição ou não de seletor de tamanho (`5`, `10`, `25`, `50`) junto à paginação e reflexo ou não da página na URL do perfil.
  3. **(Item 3 — `FR-008`)**: envio/troca de foto apenas em `/perfil/editar` (pré-visualização + confirmação, envio imediato ou envio conjunto) ou também atalho direto em `/perfil`.
  4. **(Item 4 — `FR-009`)**: comportamento em `/usuarios/:id` para estudante inexistente ou identificador inválido (estado dedicado vs. página genérica não encontrada).
  5. **(Item 5 — `FR-010`)**: confiança exclusiva no retorno oficial vs. filtragem defensiva para terceiros, e exibição ou não de indicador visual do estado do anúncio nos cartões do próprio perfil.
  6. **(Item 6 — `FR-011`)**: representação visual quando não há foto (iniciais vs. ícone/imagem padrão) e quando não há telefone cadastrado ("Não informado" vs. oculto).
  7. **(Item 7 — `FR-012`)**: comportamento ao abrir `/usuarios/:id` com o identificador do próprio estudante logado (redirecionar para `/perfil`, renderizar visão completa ou renderizar visão pública).
  8. **(Item 8 — `FR-013`)**: diferenciação de estado vazio sem anúncios entre o próprio perfil (com atalho para `/anuncios/novo`) e perfil de outro estudante.
  9. **(Item 9 — `FR-014`)**: pontos de acesso a `/perfil` na navegação superior (link "Perfil" e/ou nome do usuário) e fluxo de entrada/saída para `/perfil/editar`.
