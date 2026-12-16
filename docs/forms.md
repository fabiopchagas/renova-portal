# Guia de formulários

O comportamento está na [spec 003](../specs/003-forms.md), e o motivo das escolhas, no [ADR 0007](adr/0007-forms-with-react-hook-form-and-zod.md).

## Exemplo completo

O schema fica na feature e usa os campos prontos de `@/lib/validation`:

```ts
// src/features/companies/schemas/company.schema.ts
import { z } from 'zod';
import { emailField, optionalField, textField } from '@/lib/validation';

export const companySchema = z.object({
  name: textField({ min: 2, max: 120 }),
  email: emailField(),
  notes: optionalField(textField({ max: 500 })),
});
```

A Server Action valida de novo, com o mesmo schema:

```ts
// src/features/companies/actions.ts
'use server';

export async function saveCompany(_prev: FormState, formData: FormData): Promise<FormState> {
  await verifySession();
  const values = readForm(formData, ['name', 'email', 'notes']);
  const parsed = companySchema.safeParse(values);
  if (!parsed.success) {
    return errorState('Revise os campos destacados.', {
      fieldErrors: toFieldErrors(parsed.error),
      values,
    });
  }
  // parsed.data: { name: 'Aurora', email: 'contato@example.com', notes: null }
  return successState('Empresa salva.');
}
```

O componente liga os dois:

```tsx
'use client';

export function CompanyForm() {
  const { state, pending, formProps, field } = useActionForm(companySchema, saveCompany);

  return (
    <form {...formProps} className={styles.form}>
      <FormMessage state={state} />
      <TextField label="Nome" required {...field('name')} />
      <TextField label="E-mail" type="email" required {...field('email')} />
      <TextField label="Observações" optional {...field('notes')} />
      <SubmitButton loading={pending}>Salvar</SubmitButton>
    </form>
  );
}
```

- `field(nome)` entrega `name`, eventos, valor inicial e erro para `TextField` ou `SelectField`.
- Devolva `values` em todo erro da action. Sem JavaScript, é o que mantém o formulário preenchido.
- Campo oculto que faz parte do schema usa `register`: `<input type="hidden" {...register('subscriptionId')} value={id} />`. Se não fizer, basta o `name`.
- Depois de um sucesso, o formulário volta ao estado inicial.
- Formulário sem campos para preencher, como o botão de pagar, usa só `useActionState`.

## Campos

| Campo                     | Digitado          | Entregue pelo schema |
| ------------------------- | ----------------- | -------------------- |
| `textField({ min, max })` | `Ana`             | `'Ana'`              |
| `emailField()`            | `Ana@Example.com` | `'ana@example.com'`  |

Todos são obrigatórios. `optionalField(campo)` aceita o campo vazio e entrega `null`.

Mensagens comuns ficam em `VALIDATION_MESSAGES`. Uma mensagem que só existe em um formulário fica no schema dele.

## Dinheiro e datas

```ts
formatCurrency(149990); // 'R$ 1.499,90'
formatDate('2026-12-05T12:00:00.000Z'); // '5 de dezembro de 2026', no fuso de São Paulo
```
