# Spec 002 — Acesso autenticado à API

## Contexto

A `renova-api` passa a exigir token. O portal precisa continuar funcionando sem mudança visível para o cliente. Decisão em [ADR 0005](../docs/adr/0005-service-authentication.md). A numeração continua a da [spec 001](001-customer-portal.md).

## Requisitos

- R27. O portal obtém um token de serviço com `client_credentials` e o envia em toda chamada que exige autenticação.
- R28. O token é reutilizado até pouco antes de expirar. Chamadas simultâneas causam um único pedido de token.
- R29. Se a API responder 401, o portal descarta o token, pede outro e repete a chamada uma única vez.
- R30. O segredo e o token ficam só no servidor e nunca aparecem em logs, no HTML ou em dados cacheados.
- R31. O segredo é obrigatório em produção. Em desenvolvimento, há um valor padrão igual ao da API.
- R32. A leitura dos planos não depende de token.

## Critérios de aceite

- [x] Todos os fluxos da spec 001 continuam passando nos testes e2e com a API protegida.
- [x] Reiniciar a API com o portal no ar não exige reiniciar o portal.
- [x] `npm run build` funciona na CI com a API protegida.

## Fora de escopo

- Login real do cliente final.
