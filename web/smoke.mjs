import assert from 'node:assert/strict';
import { pages, origin } from './src/app/catalog.ts';
const base = process.env.TEST_ORIGIN || 'http://localhost:3000';
for (const [path] of pages) {
  const res = await fetch(base + '/' + path);
  assert.equal(res.status, 200, path);
  const html = await res.text();
  if (path === '' || path === 'hiring') assert.doesNotMatch(html, /Technical services|<service-cards/);
  if (path === 'clients' || path === 'services') assert.match(html, /<service-cards/);
  assert.doesNotMatch(html, /<form\b/i);
  assert.ok(html.includes('/satendra-icon.png'), path);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, path);
  assert.ok(html.includes('rel="canonical" href="' + origin + '/' + path + '"'), path);
  assert.ok(html.includes('property="og:title"'), path);
  const data = JSON.parse(
    html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1],
  );
  assert.equal(data['@graph'][0]['@type'], 'Person');
  if (path.startsWith('services/')) assert.equal(data['@graph'][1]['@type'], 'Service');
}
console.log(pages.length + ' static routes passed.');
