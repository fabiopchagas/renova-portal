import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { signIn } from './fixtures';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
}

test.describe('Accessibility (R24)', () => {
  for (const path of ['/', '/sign-in', '/subscribe/pln_pro', '/page-that-does-not-exist']) {
    test(`public page ${path}`, async ({ page }) => {
      await page.goto(path);
      await expectNoViolations(page);
    });
  }

  test('account pages and dialogs', async ({ page }) => {
    await page.goto('/sign-in');
    const email = await page.getByRole('strong').filter({ hasText: '@' }).textContent();
    await signIn(page, email!);
    await expect(page.getByRole('region', { name: 'Assinatura' })).toBeVisible();
    await expectNoViolations(page);

    await page.getByRole('button', { name: 'Cancelar assinatura' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoViolations(page);
    await page.keyboard.press('Escape');

    await page.goto('/account/invoices');
    await expectNoViolations(page);
  });

  test('usable at 360 px (R25)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const path of ['/', '/subscribe/pln_pro']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `${path} scrolls sideways`).toBe(false);
    }
  });
});
