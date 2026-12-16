import { expect, test } from '@playwright/test';
import { API_URL } from './api';

test.describe('Plans', () => {
  test('come in the prerendered HTML, with no browser request to the API (R2, R7)', async ({
    page,
    request,
  }) => {
    const html = await (await request.get('/')).text();
    for (const name of ['Starter', 'Pro', 'Business', 'Pro Anual']) expect(html).toContain(name);
    expect(html).not.toContain('Essencial (legado)');

    const apiCalls: string[] = [];
    page.on('request', (req) => {
      if (req.url().startsWith(API_URL)) apiCalls.push(req.url());
    });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Planos', level: 2 })).toBeVisible();
    expect(apiCalls).toEqual([]);
  });

  test('switch between monthly and annual billing (R6, R8)', async ({ page }) => {
    await page.goto('/');
    const starter = page.getByRole('article', { name: 'Starter' });
    const annual = page.getByRole('article', { name: 'Pro Anual' });
    await expect(starter).toBeVisible();
    await expect(annual).toBeHidden();

    await page.getByRole('radio', { name: 'Anual' }).check();
    await expect(annual).toBeVisible();
    await expect(annual).toContainText('Equivale a R$ 124,17/mês');
    await expect(starter).toBeHidden();
  });

  test('retired or unknown plans are not found', async ({ page }) => {
    await page.goto('/subscribe/pln_legacy');
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
  });
});
