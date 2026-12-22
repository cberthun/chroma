import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fill } from '../tools/site.mjs';
import { addSeo, sitemapXml } from '../tools/seo.mjs';

const config = { name: 'Test', url: 'https://example.org', ogImage: 'og.png' };
const page = '<head><title>A &amp; B</title><meta name="description" content="Text"></head>';

test('füllt Platzhalter und lehnt unbekannte Schlüssel ab', () => {
  assert.equal(fill('<p>{{site.name}}</p>', config, 'x.html'), '<p>Test</p>');
  assert.throws(() => fill('{{site.oops}}', config, 'x.html'), /oops/);
});

test('ergänzt die Link-Vorschau nur auf öffentlichen Seiten', () => {
  const html = addSeo(page, 'preise.html', config);
  assert.match(html, /rel="canonical" href="https:\/\/example\.org\/preise\.html"/);
  assert.match(html, /og:title" content="A &amp; B"/);
  assert.equal(addSeo(page, 'app/index.html', config), page);
  assert.match(addSeo(page, '404.html', config), /noindex/);
});

test('lässt versteckte Seiten und das Dashboard aus der Sitemap', () => {
  const xml = sitemapXml(['index.html', '404.html', 'app/login.html'], config);
  assert.match(xml, /<loc>https:\/\/example\.org\/<\/loc>/);
  assert.doesNotMatch(xml, /404|app\//);
});
