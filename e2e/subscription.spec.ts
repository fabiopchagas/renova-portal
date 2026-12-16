import { expect, test } from '@playwright/test';
import { emailWithSubscription } from './api';
import { signIn, signUp, uniqueEmail } from './fixtures';

test.describe('Subscription', () => {
  test('signing up creates a trial and signs in (R13)', async ({ page }) => {
    await signUp(page, 'pln_pro', uniqueEmail('signup'));
    const card = page.getByRole('region', { name: 'Assinatura' });
    await expect(card).toContainText('Pro');
    await expect(card).toContainText('Em teste');
    await expect(card).toContainText('Fim do período de teste');
    await expect(page.getByRole('link', { name: 'Minha conta' })).toBeVisible();
  });

  test('a registered e-mail is flagged on the field (R14)', async ({ page }) => {
    const email = await emailWithSubscription('active');
    await page.goto('/subscribe/pln_starter');
    await page.getByRole('textbox', { name: 'Nome' }).fill('Outra Pessoa');
    await page.getByRole('textbox', { name: 'E-mail' }).fill(email.toUpperCase());
    await page.getByRole('button', { name: /Começar 14 dias grátis/ }).click();

    const field = page.getByRole('textbox', { name: 'E-mail' });
    await expect(field).toHaveAccessibleDescription(/Já existe uma conta com este e-mail/);
    await expect(field).toHaveValue(email.toUpperCase());
    await expect(page.getByRole('link', { name: 'Entrar na minha conta' })).toBeVisible();
  });

  test('changing plan and cancelling (R18)', async ({ page }) => {
    await signUp(page, 'pln_starter', uniqueEmail('change'));
    const card = page.getByRole('region', { name: 'Assinatura' });

    await page.getByRole('button', { name: 'Trocar de plano' }).click();
    const changeDialog = page.getByRole('dialog', { name: 'Trocar de plano' });
    await changeDialog.getByRole('combobox', { name: 'Novo plano' }).selectOption('pln_business');
    await changeDialog.getByRole('button', { name: 'Confirmar troca' }).click();
    await expect(page.getByRole('status')).toHaveText('Plano alterado para Business.');
    await expect(card).toContainText('R$ 399,00/mês');

    await page.getByRole('button', { name: 'Cancelar assinatura' }).click();
    const cancelDialog = page.getByRole('dialog', { name: 'Cancelar assinatura' });
    await cancelDialog.getByRole('combobox', { name: 'Motivo' }).selectOption('Encerrou o negócio');
    await cancelDialog.getByRole('button', { name: 'Cancelar assinatura' }).click();
    await expect(card).toContainText('foi cancelada em');
    await expect(card.getByRole('link', { name: 'Assinar de novo' })).toBeVisible();
  });

  test('paying the overdue invoice reactivates the subscription (R17, R20)', async ({ page }) => {
    await signIn(page, await emailWithSubscription('past_due'));
    await expect(page).toHaveURL('/account');
    await expect(page.getByText('Pagamento pendente').first()).toBeVisible();

    await page.getByRole('link', { name: 'ver faturas' }).click();
    await expect(page).toHaveURL('/account/invoices');
    await page
      .getByRole('button', { name: /^Pagar a fatura/ })
      .first()
      .click();

    await page.getByRole('link', { name: 'Assinatura' }).click();
    const card = page.getByRole('region', { name: 'Assinatura' });
    await expect(card).toContainText('Ativa');
    await expect(page.getByText('Pagamento pendente')).toHaveCount(0);
  });
});
