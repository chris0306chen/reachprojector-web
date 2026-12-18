import { expect, test } from '@playwright/test';

test('published category links lead to products, not editorial notes', async ({ page }) => {
  await page.goto('/en');
  const links = await page.locator('main a[href*="products?category="]').evaluateAll(
    nodes => nodes.map(node => node.getAttribute('href')!)
  );
  expect(links).toContain('/en/products?category=projectors');
  for (const link of links) {
    await page.goto(link);
    await expect(page.locator('a[href*="/en/products/"]').first()).toBeVisible();
    await expect(page.locator('body')).not.toContainText('before publication');
  }
});

test('sitemap lists canonical destinations and skips closed review pages', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.ok()).toBeTruthy();
  const xml = await response.text();
  expect(xml).not.toMatch(/\/(reviews|solutions|professional-projection-mapping|oem-projection-modules)[/<"]/);
  for (const locale of ['en', 'zh', 'ru', 'es', 'ar']) {
    expect(xml).toContain(`/${locale}/oem-modules</loc>`);
    const path = `/${locale}/warranty`;
    const policy = await request.get(path);
    expect(await policy.text()).toContain(`rel="canonical" href="https://www.reachprojector.com${path}"`);
  }
});
