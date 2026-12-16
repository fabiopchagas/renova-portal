import { expect, type Page } from '@playwright/test';

export const uniqueEmail = (label: string) =>
  `e2e.${label}.${Date.now()}.${Math.floor(Math.random() * 1e4)}@example.com`;

export async function signIn(page: Page, email: string, path = '/sign-in') {
  await page.goto(path);
  await page.getByRole('textbox', { name: 'E-mail' }).fill(email);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
}

export async function signUp(page: Page, planId: string, email: string) {
  await page.goto(`/subscribe/${planId}`);
  await page.getByRole('textbox', { name: 'Nome' }).fill('Cliente E2E');
  await page.getByRole('textbox', { name: 'E-mail' }).fill(email);
  await page.getByRole('button', { name: /Começar 14 dias grátis/ }).click();
  await expect(page).toHaveURL('/account');
}
