// Baut die Angaben aus site.config.json in die fertigen Seiten ein.
import { readdirSync, readFileSync } from 'node:fs';
import { writeFile, mkdir } from 'node:fs/promises';
import { Transform } from 'node:stream';
import { addSeo, robotsTxt, sitemapXml } from './seo.mjs';

export const readConfig = () => {
  const config = JSON.parse(readFileSync('site.config.json', 'utf8'));
  // SITE_URL überschreibt die Adresse, z. B. für eine Testumgebung
  config.url = (process.env.SITE_URL || config.url).replace(/\/+$/, '');
  return config;
};

export const each = (change) => new Transform({
  objectMode: true,
  transform(file, _, done) {
    try {
      if (file.contents) change(file);
      done(null, file);
    } catch (error) {
      done(error);
    }
  },
});

// {{site.name}}, {{site.email}} … in Seiten und Bausteinen ersetzen
export const fill = (html, config, where) => html.replace(/\{\{site\.(\w+)\}\}/g, (match, key) => {
  if (!(key in config)) throw new Error(`${where}: ${match} fehlt in site.config.json`);
  return String(config[key]);
});

export const siteData = () => {
  const config = readConfig();
  return each((file) => {
    const name = file.relative.replaceAll('\\', '/');
    const html = fill(file.contents.toString('utf8'), config, name);
    file.contents = Buffer.from(addConsent(addSeo(html, name, config), name, config));
  });
};

// Cookie-Banner nur, wenn er in site.config.json eingeschaltet ist (nicht im Dashboard)
const addConsent = (html, name, config) => {
  if (!config.cookieBanner || name.startsWith('app/')) return html;
  const banner = fill(readFileSync('src/partials/consent.html', 'utf8'), config, 'consent.html');
  return html.replace('</body>', () => `${banner}</body>`);
};

// sitemap.xml und robots.txt aus den vorhandenen Seiten
export async function seoFiles() {
  const config = readConfig();
  await mkdir('dist', { recursive: true });
  await writeFile('dist/robots.txt', robotsTxt(config));
  if (!config.url) return;
  if (config.url.includes('example.com')) console.warn('Hinweis: In site.config.json steht noch die Beispiel-Adresse (url).');
  const names = readdirSync('src/pages', { recursive: true }).map((n) => n.replaceAll('\\', '/')).filter((n) => n.endsWith('.html'));
  await writeFile('dist/sitemap.xml', sitemapXml(names, config));
}
