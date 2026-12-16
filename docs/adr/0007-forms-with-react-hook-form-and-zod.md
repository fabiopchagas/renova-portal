# ADR 0007 — Formulários com React Hook Form e Zod

- **Status:** aceita
- **Data:** 2026-12-16

## Contexto

Só com `useActionState`, os erros aparecem depois de ir ao servidor. Os formulários precisam validar no navegador e também funcionar sem JavaScript (R22).

## Decisão

- **Zod** define os schemas, em `schemas/` de cada feature. O mesmo schema valida no navegador e na Server Action, que segue sendo a autoridade.
- **React Hook Form** cuida dos campos e erros no navegador. O hook `useActionForm` o une ao `useActionState`: o `<form>` mantém a `action`, e o React Hook Form só entra quando há JavaScript.
- **Campos não controlados, sem `defaultValues`.** O valor fica no DOM, para não apagar o que a pessoa digitou antes da hidratação.
- **Features não importam essas bibliotecas.** Usam `src/components/form` e `src/lib`. O ESLint verifica.

## Alternativas consideradas

- **Chamar a Server Action dentro do `handleSubmit`, sem `action` no formulário:** é o uso comum do React Hook Form, mas quebra o envio sem JavaScript.

## Consequências

- As páginas `/sign-in` e `/subscribe/[planId]` carregam cerca de 50 KB a mais de JavaScript (gzip). A home não muda.
- Regras que dependem de dados, como e-mail já cadastrado, continuam só no servidor.
