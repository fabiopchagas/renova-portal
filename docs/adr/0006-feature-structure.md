# ADR 0006 — Estrutura por feature

- **Status:** aceita
- **Data:** 2026-12-16

## Contexto

O código de cada domínio estava espalhado entre `actions/`, `components/<domínio>/` e um `lib/validation.ts` com todos os schemas. Nada impedia um domínio de usar o interior de outro.

## Decisão

- Cada funcionalidade fica em `src/features/<feature>/`, com `actions.ts`, `components/`, `schemas/` e `constants/`, só quando existem. As features são `auth`, `subscriptions`, `invoices` e `plans`.
- **Uma feature não importa outra.** `src/app` junta as partes. O `SiteHeader`, por exemplo, recebe os links da conta por prop.
- O compartilhado continua em `src/components` (visual, formulários e layout) e `src/lib`, que não importam de features.
- O ESLint (`no-restricted-imports`) garante essas regras.

## Alternativas consideradas

- **`index.ts` como API pública de cada feature**, como no `renova-app`: aqui nenhuma feature depende de outra, então seria uma camada sem uso. Também misturaria Server e Client Components no mesmo módulo.
- **Mover `components` e `lib` para `src/shared`:** só mudaria caminhos, sem ganho.

## Consequências

- Uma mudança de domínio fica em uma pasta só, com os testes ao lado.
- Se uma feature precisar de outra, o código comum vai para `src/lib` ou `src/components`, ou a composição sobe para `src/app`.
