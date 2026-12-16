# Guia de testes

O motivo das escolhas está no [ADR 0008](adr/0008-colocated-tests.md).

## Comandos

| Comando                 | O que faz                                                    |
| ----------------------- | ------------------------------------------------------------ |
| `npm test`              | Unitários e de componentes                                   |
| `npm run test:watch`    | Os mesmos, refazendo a cada alteração                        |
| `npm run test:coverage` | Com cobertura; falha abaixo de 80%. Relatório em `coverage/` |
| `npm run test:e2e`      | Ponta a ponta, contra o build de produção e a API no ar      |

Para rodar um arquivo: `npx vitest run src/features/auth/actions`.

## Onde fica cada teste

Ao lado do arquivo testado, com o mesmo nome. `*.spec.ts` roda em Node e `*.spec.tsx`, em jsdom.

`tests/` guarda só o que é compartilhado, importado por `@/tests`:

| Pasta        | Conteúdo                                                                            |
| ------------ | ----------------------------------------------------------------------------------- |
| `setup/`     | Preparo do jsdom                                                                    |
| `factories/` | `createCustomer`, `createPlan`, `createSubscription`, `createInvoice`, `createPage` |
| `mocks/`     | Cliente da API e `server-only`                                                      |
| `helpers/`   | `createFormData`, `normalizeSpaces` e `renderPage`                                  |

## Como escrever

Separe preparar, agir e verificar (AAA) com uma linha em branco, sem comentários. Dê nome ao comportamento e cite o requisito da spec quando houver um.

```tsx
vi.mock('../actions', () => ({ signIn: vi.fn() }));

it('asks for a valid e-mail before calling the server', async () => {
  const user = userEvent.setup();
  render(<SignInForm next="/account" />);

  await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'ana');
  await user.click(screen.getByRole('button', { name: 'Entrar' }));

  expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(
    'Informe um e-mail válido.',
  );
  expect(signIn).not.toHaveBeenCalled();
});
```

- Busque elementos pelo papel e nome acessível, e interaja com `userEvent`.
- Simule só a fronteira: as actions nos componentes, `@/lib/api` nas actions e páginas, o cliente HTTP em `lib/api`.
- Server Components assíncronos usam `await renderPage(<Page />)`. Erros e redirecionamentos rejeitam a promessa.
- `normalizeSpaces()` troca o espaço especial que o `Intl` põe em `R$ 149,00` por um comum.
