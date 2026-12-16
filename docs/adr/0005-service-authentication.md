# ADR 0005 — Portal autenticado como serviço

- **Status:** aceita
- **Data:** 2026-12-15

## Contexto

A `renova-api` passa a exigir token (ADR 0005 dela). O portal lê e altera clientes, assinaturas e faturas sem token e deixaria de funcionar.

## Decisão

- O portal se identifica como serviço, com `client_credentials` e escopo `portal`.
- O token é obtido sob demanda no servidor, reutilizado em memória e trocado pouco antes de expirar. Requisições simultâneas compartilham o mesmo pedido de token.
- A sessão simulada do cliente final ([ADR 0002](0002-simulated-session.md)) não muda.

## Consequências

- O token identifica o portal, não o cliente. Quem garante que cada pessoa só vê os próprios dados continua sendo o portal, com `verifySession()`.
- Entrar só com o e-mail continua inseguro e aceitável apenas com dados fictícios.
- Os planos continuam públicos na API, então o pré-render deles não depende de credenciais.
- Os testes e2e, que chamam a API diretamente, também precisam de token.
