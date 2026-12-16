import { expect, test } from '@playwright/test';
import { signIn } from './fixtures';

test.describe('Session', () => {
  test('protected pages send visitors to sign in and back (R11, R12)', async ({ page }) => {
    await page.goto('/account/invoices');
    await expect(page).toHaveURL('/sign-in?next=%2Faccount%2Finvoices');

    const email = await page.getByRole('strong').filter({ hasText: '@' }).textContent();
    await page.getByRole('textbox', { name: 'E-mail' }).fill(email!);
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page).toHaveURL('/account/invoices');
  });

  test('unknown e-mails get a field error', async ({ page }) => {
    await signIn(page, 'ninguem@example.com');
    await expect(page.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(
      'Não encontramos uma conta com este e-mail.',
    );
  });

  test('a forged session cookie is rejected (R10)', async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: 'renova-session', value: 'cus_0001.9999999999.forged', url: baseURL! },
    ]);
    await page.goto('/account');
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test('signing out ends the session', async ({ page }) => {
    await page.goto('/sign-in');
    const email = await page.getByRole('strong').filter({ hasText: '@' }).textContent();
    await signIn(page, email!);
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL('/');
    await page.goto('/account');
    await expect(page).toHaveURL(/\/sign-in/);
  });
});

test.describe('Without JavaScript (R22)', () => {
  test.use({ javaScriptEnabled: false });

  test('sign-in works with a plain form post', async ({ page }) => {
    await page.goto('/sign-in');
    const email = await page.getByRole('strong').filter({ hasText: '@' }).textContent();
    await signIn(page, email!);
    await expect(page).toHaveURL('/account');
    await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
  });

  test('sign-up shows server errors and keeps the values', async ({ page }) => {
    await page.goto('/subscribe/pln_pro');
    await page.getByRole('textbox', { name: 'Nome' }).fill('Sem Script');
    await page.getByRole('textbox', { name: 'E-mail' }).fill('e-mail-invalido');
    await page.getByRole('button', { name: /Começar 14 dias grátis/ }).click();

    await expect(page.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(
      'Informe um e-mail válido.',
    );
    await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveValue('Sem Script');
  });
});
