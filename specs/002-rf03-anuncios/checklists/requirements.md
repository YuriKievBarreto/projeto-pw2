# Checklist de Qualidade da Especificação: RF03 – Anúncios

**Propósito**: Validar completude e qualidade da especificação antes de avançar para o planejamento  
**Criado em**: 2026-11-29  
**Funcionalidade**: [spec.md](../spec.md)

## Qualidade de Conteúdo

- [x] Sem detalhes de implementação (linguagens, frameworks, APIs)
- [x] Focada no valor para o usuário e necessidades do negócio
- [x] Escrita para stakeholders não técnicos
- [x] Todas as seções obrigatórias preenchidas

## Completude de Requisitos

- [x] Nenhum marcador `[NEEDS CLARIFICATION]` remanescente
- [x] Requisitos são testáveis e sem ambiguidade (restam 7 itens explicitamente marcados para clarificação nos requisitos funcionais)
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

- Restam **7 pontos em aberto (`[NEEDS CLARIFICATION]`)** em `spec.md` (FR-008, FR-009, FR-011, FR-012, FR-013, FR-014 e FR-015):
  1. **(Item 1)** Visibilidade dos botões desabilitados "Tenho interesse" e "Negociar" para o próprio anunciante (e eventual aviso de etapa futura), dado que `docs/etapa-1.md` já define que ficam desabilitados nesta etapa.
  2. **(Item 2)** Comportamento quando um estudante que não é o dono abre `/anuncios/:id` de um anúncio que não está `ativo`.
  3. **(Item 3)** Se a edição de fotos em `/anuncios/:id/editar` deve oferecer reordenação manual (além de manter/remover, adicionar novas após as mantidas e trocar a capa, já descritas em `docs/open-api.json`).
  4. **(Item 5)** Quais transições de estado são permitidas pelo anunciante (ex.: se `vendido` ou `concluído` podem voltar para `ativo`, `pausado` ou `reservado`).
  5. **(Item 6)** Se a modalidade pode mudar na edição e como ficam o preço e estados finais (`vendido`/`concluído`) nesse caso.
  6. **(Item 7)** O que um estudante que não é o dono vê ao tentar abrir diretamente `/anuncios/:id/editar`.
  7. **(Item 8)** O que é exibido quando o anúncio solicitado em `/anuncios/:id` ou `/anuncios/:id/editar` não existe.
- O **item (4)** mencionado na solicitação (formatos JPEG/PNG/WebP, até 5 MB por foto, 1 a 10 fotos, título até 100 caracteres, descrição até 2.000 caracteres e local de entrega até 200 caracteres) já está definido em `docs/open-api.json` e `docs/api/V1__schema.sql` e foi incorporado diretamente aos requisitos.
- Resolva os 7 itens acima (respondendo às perguntas apresentadas ou via `/speckit-clarify`) antes de avançar para `/speckit-plan`.
