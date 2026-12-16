# ADR 0004 — Cliente HTTP tipado a partir do OpenAPI

- **Status:** aceita
- **Data:** 2026-12-05

## Contexto

A `renova-api` publica OpenAPI em `/docs/json`. Escrever tipos e URLs à mão deixaria o portal fora de sincronia com a API sem que o compilador percebesse.

## Decisão

- Gerar os tipos com `openapi-typescript` (`npm run api:types`) em `src/lib/api/schema.ts`, versionado no repositório.
- Fazer as chamadas com `openapi-fetch`: caminho, parâmetros, corpo e resposta são checados pelo TypeScript.
- Concentrar o acesso em funções por recurso (`src/lib/api/*.ts`). Toda falha vira `ApiError`.

## Consequências

- Mudou a API: roda `npm run api:types` e o typecheck aponta o que o portal precisa ajustar.
- O painel (`renova-app`) usa `$fetch` com os mesmos tipos gerados; os dois mostram abordagens diferentes para o mesmo contrato.
