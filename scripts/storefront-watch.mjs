import assert from 'node:assert/strict';

const base = 'https://www.reachprojector.com';
async function check(path) {
  const response = await fetch(base + path, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path + ' HTTP ' + response.status);
  if (path === '/api/shipping/quote') {
    const { countries } = await response.json();
    assert.ok(Array.isArray(countries) && countries.length > 0, 'No automatic shipping routes');
    for (const code of ['US', 'RU', 'GB']) assert.ok(countries.includes(code), code + ' automatic shipping unavailable');
    const ending = Number(response.headers.get('X-Coverage-Ending-7d'));
    if (ending > 0) console.warn('::warning::Automatic shipping coverage ends within 7 days for ' + ending + ' destinations');
    return;
  }
  const html = await response.text();
  assert.ok(html.includes('rel="canonical" href="' + base + path + '"'), path + ' canonical missing');
  assert.ok(!/<meta name="robots" content="[^"]*noindex/i.test(html), path + ' noindex');
  if (path === '/en/products') assert.ok(html.includes('href="/en/products/'), 'No active products');
  if (path === '/en/oem-modules') assert.ok(html.includes('<form'), 'Missing inquiry form');
}
for (const path of ['/en', '/en/products', '/en/oem-modules', '/api/shipping/quote']) {
  try {
    await check(path);
    console.log('OK', path);
  } catch (error) {
    console.error('::error::', path, error.message);
    process.exitCode = 1;
  }
}
