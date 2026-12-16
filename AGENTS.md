# AGENTS.md

Contexto para agentes de IA (e pessoas) que trabalham neste repositório.

## Projeto

Portal do cliente final do Renova, um SaaS fictício de gestão de assinaturas. Consome a `renova-api` e usa os tokens do Design System `@renova/ui`.

## Fluxo de trabalho (Spec-Driven Development)

1. Toda tela ou fluxo novo começa pela spec em `specs/`, com requisitos numerados.
2. Decisões de arquitetura viram ADR em `docs/adr/`.
3. Testes citam o requisito quando cobrem um (ex.: `R13`).
4. Nenhuma mudança é concluída sem `npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run test:e2e` e `npm run build` passando (o build precisa da API no ar).

## Stack

Next.js 16 (App Router, Cache Components, Server Actions), React 19, TypeScript strict, openapi-fetch, React Hook Form + Zod, CSS Modules sobre `@renova/ui/tokens.css`, Vitest + Testing Library, Playwright.

## Estrutura

```
src/
  app/               rotas; páginas finas que compõem componentes
  features/          uma pasta por funcionalidade (ADR 0006): auth, subscriptions, invoices, plans
    <feature>/       actions.ts, components/, schemas/ e constants/, só quando existem
  components/ui/     componentes genéricos (Button, Field, Alert, Dialog...)
  components/form/   useActionForm (ADR 0007)
  components/layout/ header, footer e navegação
  lib/api/           cliente tipado, ApiError e funções por recurso (server-only)
  lib/auth/          sessão assinada e verifySession()
  lib/               formatação, status e campos de validação
  proxy.ts           redirecionamento otimista de /account
tests/               apoio aos testes: setup, factories, mocks e helpers
e2e/                 testes ponta a ponta (Playwright)
```

## Convenções

- A API só é chamada no servidor, pelas funções de `src/lib/api`. Client Components recebem dados por props e alteram dados por Server Actions.
- Em `src/lib/api`, usar `api` (envia o token de serviço) e deixar `publicApi` só para rotas abertas da API, como a leitura dos planos.
- Toda Server Action que mexe em dados do cliente chama `verifySession()` primeiro.
- Uma feature não importa outra; `src/app` compõe. `components` e `lib` não importam de features. O ESLint verifica.
- Formulários usam `useActionForm`, com o schema em `schemas/` da feature, e a Server Action valida de novo com o mesmo schema (`docs/forms.md`). Features não importam `react-hook-form`.
- Testes ficam ao lado do arquivo testado, no padrão AAA, sem comentários: `*.spec.ts` em Node e `*.spec.tsx` em jsdom. `tests/` guarda só apoio compartilhado. Cobertura mínima de 80% (`docs/testing.md`).
- Server Actions retornam `FormState` (`{ status, message, fieldErrors }`) e não lançam erro para falhas esperadas.
- Dinheiro chega em centavos; formatar só na exibição com `formatCurrency`.
- Nunca escrever tipos de resposta da API à mão: usar `src/lib/api/types.ts`. Se a API mudar, rodar `npm run api:types`.
- Estilos só com tokens semânticos do Design System (`--rn-color-*`, `--rn-space-*`), nunca cores literais.
- Textos da interface e conteúdo da documentação em português. Código, rotas, parâmetros de URL, nomes de arquivos e pastas, testes e commits em inglês (Conventional Commits).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
