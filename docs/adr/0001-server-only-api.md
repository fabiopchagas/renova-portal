# ADR 0001 — API chamada só no servidor

- **Status:** aceita
- **Data:** 2026-12-05

## Contexto

O portal precisa ler dados públicos (planos) e dados do cliente logado (assinatura, faturas), e alterar dados (assinar, trocar de plano, cancelar, pagar).

## Decisão

- Leituras em Server Components; escritas em Server Actions. O navegador nunca chama a `renova-api` diretamente.
- O endereço da API fica em `API_URL`, variável só do servidor (sem o prefixo `NEXT_PUBLIC_`).
- O código que fala com a API importa `server-only`, para o build falhar se ele for parar num Client Component.
- Com Cache Components:
  - os planos são buscados numa função com `'use cache'`, `cacheLife('hours')` e `cacheTag('plans')`, e entram no HTML pré-renderizado;
  - dados do cliente não são cacheados e são lidos dentro de `<Suspense>`, depois da verificação da sessão;
  - depois de uma Server Action, `refresh()` renderiza de novo os dados da rota atual.
- `/sign-in` e `/subscribe/[planId]` usam `export const instant = false` e não colocam os formulários dentro de `<Suspense>`. Conteúdo em streaming só aparece com JavaScript; renderizadas por requisição, essas páginas trazem o formulário no próprio HTML e funcionam sem JavaScript (R22).

## Consequências

- O portal funciona como backend-for-frontend: o navegador só conhece as rotas do portal.
- A sessão simulada (ADR 0002) fica toda no servidor.
- `next build` pré-renderiza os planos e por isso precisa da API no ar. A CI sobe a API antes do build.
- Com o shell pré-renderizado, uma rota que chama `notFound()` depois do início do streaming responde `200` com `<meta name="robots" content="noindex">`, como documentado pelo Next.js.
