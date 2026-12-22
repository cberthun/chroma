// Prüft die fertigen Seiten in dist/: npm run check
// Gefunden werden: tote Links und Anker, fehlende Dateien, doppelte IDs, offene Platzhalter
// und häufige Fehler bei der Barrierefreiheit. Kein vollständiger HTML- oder WCAG-Test.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve('dist');
if (!existsSync(root)) {
  console.error('dist/ fehlt – zuerst „npm run build“ ausführen.');
  process.exit(1);
}

const pages = new Map(readdirSync(root, { recursive: true })
  .filter((name) => name.endsWith('.html'))
  .map((name) => {
    const path = join(root, name);
    // Kommentare und Skriptinhalte sind kein Markup
    const html = readFileSync(path, 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/(<(script|style)\b[^>]*>)[\s\S]*?(<\/\2>)/g, '$1$3');
    return [path, html];
  }));

// Ein Start-Tag samt Attributen; ">" darf in Werten vorkommen
const tagPattern = /<([a-z][a-z0-9-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/gi;
const attributes = (source) => Object.fromEntries([...source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
  .map(([, name, a, b, c]) => [name.toLowerCase(), a ?? b ?? c ?? '']));
const tags = (html) => [...html.matchAll(tagPattern)].map((m) => ({ name: m[1].toLowerCase(), attr: attributes(m[2]), index: m.index }));
const parsed = new Map([...pages].map(([path, html]) => [path, tags(html)]));
const ids = new Map([...parsed].map(([path, list]) => [path, list.map((t) => t.attr.id).filter(Boolean)]));

const errors = [];
for (const [path, html] of pages) {
  const list = parsed.get(path);
  const report = (message) => errors.push(`${relative(root, path).replaceAll('\\', '/')}: ${message}`);
  const own = new Set(ids.get(path));

  const seen = new Set();
  ids.get(path).forEach((id) => (seen.has(id) ? report(`ID „${id}“ ist doppelt`) : seen.add(id)));

  if (!/<html[^>]*\slang="/.test(html)) report('lang-Attribut fehlt');
  if (!/<title>[^<]+<\/title>/.test(html)) report('Seitentitel fehlt');
  if (!path.includes(`${join(root, 'app')}`) && !/<meta name="description" content="[^"]+"/.test(html)) report('Beschreibung (meta description) fehlt');
  if (!list.some((t) => t.name === 'h1')) report('Überschrift h1 fehlt');
  const open = html.match(/\{\{[^}]*\}\}|@@\w+[^\s<"]*/);
  if (open) report(`Platzhalter nicht ersetzt: ${open[0]}`);

  for (const { name, attr, index } of list) {
    for (const key of ['href', 'src']) {
      const value = attr[key];
      if (value === undefined) continue;
      if (value === '' || value === '#') { report(`leeres ${key} an <${name}>`); continue; }
      if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) continue;
      const [file, anchor] = value.split('#');
      const clean = file.split('?')[0];
      let target = clean ? resolve(clean.startsWith('/') ? root : dirname(path), clean.replace(/^\//, '')) : path;
      if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      if (!existsSync(target)) report(`totes Ziel: ${value}`);
      else if (anchor && ids.has(target) && !ids.get(target).includes(anchor)) report(`Anker fehlt: ${value}`);
    }
    for (const key of ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'data-dropdown', 'data-open-modal']) {
      if (key === 'for' && name !== 'label') continue;
      (attr[key] ?? '').split(/\s+/).filter(Boolean).forEach((id) => { if (!own.has(id)) report(`${key}="${id}" zeigt ins Leere`); });
    }
    if (name === 'img' && attr.alt === undefined) report(`Bild ohne alt: ${attr.src}`);

    const named = attr['aria-label'] || attr['aria-labelledby'] || attr.title;
    if (name === 'button' || name === 'a') {
      const inner = html.slice(index, html.indexOf(`</${name}>`, index)).replace(/^[\s\S]*?>/, '');
      const text = inner.replace(/<[^>]+>/g, '').trim();
      if (!named && !text && !/\s(alt|aria-label)="[^"]+"/.test(inner)) report(`<${name}> ohne Beschriftung`);
    }
    if (['input', 'select', 'textarea'].includes(name) && !['hidden', 'submit', 'button', 'reset'].includes(attr.type)) {
      const before = html.slice(0, index);
      const wrapped = before.lastIndexOf('<label') > before.lastIndexOf('</label>');
      const linked = attr.id && list.some((t) => t.name === 'label' && t.attr.for === attr.id);
      if (!named && !wrapped && !linked) report(`Formularfeld ohne Beschriftung: <${name} ${attr.name ?? attr.type ?? ''}>`);
    }
  }
}

if (errors.length) {
  console.error(`${errors.join('\n')}\n\n${errors.length} Problem(e) in ${pages.size} Seiten.`);
  process.exit(1);
}
console.log(`Alles in Ordnung: ${pages.size} Seiten geprüft.`);
