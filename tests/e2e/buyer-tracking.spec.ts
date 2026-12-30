import { test, expect } from '@playwright/test';
import { locales } from '../../src/i18n/config';
import { getOrderCopy, getOrderStatusLabel } from '../../src/lib/order-copy';

for (const locale of locales) {
  test('buyer order tracking: ' + locale, async ({ page }) => {
    const orderId = 'ORD-STRIPE-9x0aQz10Foo';
    const copy = getOrderCopy(locale);
    await page.route('**/api/orders/lookup', route => {
      const body = route.request().postDataJSON();
      if (body.email !== 'buyer@example.invalid' || body.orderId !== orderId) {
        return route.fulfill({status:404, json:{error:'Order not found'}});
      }
      return route.fulfill({json:{order:{order_id:orderId, product_name:'Fixture', quantity:1,
        amount:'5', currency:'USD', status:'shipped', tracking_number:'TEST-123', shipping_method:'Air'}}});
    });
    await page.goto('/' + locale + '/order-lookup');
    const main = page.getByRole('main').filter({hasText:copy.lookupTitle}).last();
    const form = main.locator('form');
    await form.locator('input[placeholder="ORD-..."]').fill(orderId);
    await form.locator('input[type=email]').fill('buyer@example.invalid');
    await form.locator('button').click();
    await expect(main.getByText('TEST-123')).toBeVisible();
    await expect(main.getByText(getOrderStatusLabel(locale, 'shipped'), {exact:true})).toBeVisible();
    await form.locator('input[type=email]').fill('wrong@example.invalid');
    await form.locator('button').click();
    await expect(form.getByRole('alert')).toHaveText(copy.orderNotFound);
    await expect(main.getByText('TEST-123')).toHaveCount(0);
  });
}
