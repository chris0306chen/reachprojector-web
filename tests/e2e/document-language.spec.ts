import { expect, test } from '@playwright/test';

for (const lang of ['en', 'zh', 'es', 'ru', 'ar', 'zh-CN']) {
  const path = lang === 'zh-CN' ? '/admin/login' : `/${lang}/oem-modules`;
  test(`single localized document: ${path}`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const roots = html.match(/<html\b[^>]*>/gi);
    expect(roots).toHaveLength(1);
    expect(roots![0]).toContain(`lang="${lang}"`);
    expect(roots![0]).toContain(`dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`);
    expect(html.match(/<body\b/gi)).toHaveLength(1);
  });
}
