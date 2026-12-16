# ADR 0008 — Testes ao lado do código e cobertura mínima

- **Status:** aceita
- **Data:** 2026-12-16

## Contexto

Os testes já ficavam ao lado do código, mas cada um criava os próprios dados de exemplo e não havia medida de cobertura. Páginas, sessão e funções da API não tinham teste unitário.

## Decisão

- `tests/` guarda só apoio compartilhado: setup, fábricas, mocks e helpers. Nenhum teste fica lá.
- O sufixo escolhe o ambiente: `*.spec.ts` roda em Node e `*.spec.tsx`, em jsdom.
- Cobertura mínima global de 80% em statements, branches, functions e lines, com `@vitest/coverage-v8`. Ficam fora da conta só os testes e os tipos gerados. As páginas de `src/app` entram.
- Páginas assíncronas são renderizadas com `prerender`, do `react-dom/static`, porque a Testing Library não renderiza Server Components assíncronos.
- `e2e/` fica na raiz e não entra na cobertura, porque o servidor roda em outro processo.

## Consequências

- A CI roda `npm run test:coverage` e falha abaixo do mínimo.
- O jsdom não calcula layout, e os testes de página simulam a API e o Next.js. Streaming, cookies e navegação são conferidos nos testes e2e.
