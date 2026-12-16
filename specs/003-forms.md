# Spec 003 — Formulários

## Contexto

Esta spec define o comportamento comum a todos os formulários do portal. As bibliotecas estão no [ADR 0007](../docs/adr/0007-forms-with-react-hook-form-and-zod.md), e os exemplos de uso, no [guia de formulários](../docs/forms.md). A numeração continua a da [spec 002](002-authenticated-api-access.md).

## Requisitos

- R33. Todos os formulários com campos usam a mesma base, o `useActionForm`, com um schema por formulário.
- R34. Com JavaScript, os erros aparecem ao enviar, antes de chamar o servidor, e o foco vai para o primeiro campo inválido. Depois disso, cada campo é validado de novo durante a digitação, e o erro some quando o valor muda para um válido. Vale também para erros vindos do servidor. Um envio em andamento bloqueia o seguinte.
- R35. O schema entrega os valores prontos para a API: textos sem espaços nas pontas, e-mail em minúsculas e campos opcionais vazios como `null`.
- R36. As mensagens são em português, e as regras comuns usam sempre o mesmo texto.

O servidor continua validando tudo (R21), com o mesmo schema, e os formulários continuam funcionando sem JavaScript (R22).

## Critérios de aceite

- [x] Entrar, cadastro, troca de plano e cancelamento usam a mesma base.
- [x] Os testes e2e sem JavaScript da spec 001 continuam passando.

## Fora de escopo

- Campos de CPF, CNPJ, telefone e CEP nas telas: a `renova-api` não os recebe.
