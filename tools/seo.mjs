// Link-Vorschau (Open Graph), Canonical, strukturierte Daten, sitemap.xml und robots.txt.
// Alles wird aus den fertigen Seiten gelesen – neue Seiten brauchen nichts Zusätzliches.

// Diese Seiten gehören nicht in Suchmaschinen
const hidden = new Set(['404.html', 'danke.html', 'wartung.html']);
const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export const indexable = (name) => !hidden.has(name) && !name.startsWith('app/');
const address = (config, name) => `${config.url}/${name === 'index.html' ? '' : name}`;

const decode = (text) => text
  .replace(/<[^>]+>/g, '')
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
const attr = (text) => text.replace(/&(?!\w+;|#\d+;)/g, '&amp;').replace(/"/g, '&quot;');
// "<" maskieren, damit Inhalte das script-Element nicht beenden können
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;

function structured(html, name, config) {
  const blocks = [];
  if (name === 'index.html') {
    blocks.push({
      '@type': 'Organization',
      name: config.name,
      legalName: config.legalName,
      url: address(config, name),
      logo: `${config.url}/assets/img/logo.svg`,
      email: config.email,
      telephone: config.phone,
      address: { '@type': 'PostalAddress', streetAddress: config.street, postalCode: config.zip, addressLocality: config.city, addressCountry: config.country },
    });
  }
  if (/^blog-artikel.*\.html$/.test(name)) {
    const headline = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1];
    const date = html.match(new RegExp(`(\\d{1,2})\\. (${months.join('|')}) (\\d{4})`));
    const author = html.match(/<strong class="block font-medium">([^<]+)<\/strong>/)?.[1];
    if (headline) {
      blocks.push({
        '@type': 'BlogPosting',
        headline: decode(headline),
        mainEntityOfPage: address(config, name),
        ...(date && { datePublished: `${date[3]}-${String(months.indexOf(date[2]) + 1).padStart(2, '0')}-${date[1].padStart(2, '0')}` }),
        ...(author && { author: { '@type': 'Person', name: decode(author) } }),
      });
    }
  }
  if (name === 'faq.html') {
    const questions = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map(([, question, answer]) => ({
      '@type': 'Question',
      name: decode(question.replace(/<span[^>]*aria-hidden[\s\S]*?<\/span>/g, '')),
      acceptedAnswer: { '@type': 'Answer', text: decode(answer) },
    }));
    if (questions.length) blocks.push({ '@type': 'FAQPage', mainEntity: questions });
  }
  return blocks.map(jsonLd);
}

export function addSeo(html, name, config) {
  if (!config.url || name.startsWith('app/')) return html;
  if (!indexable(name)) return html.replace('</head>', () => '<meta name="robots" content="noindex">\n</head>');

  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? config.name;
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const url = address(config, name);
  const tags = [
    `<link rel="canonical" href="${attr(url)}">`,
    `<meta property="og:type" content="${name.startsWith('blog-artikel') ? 'article' : 'website'}">`,
    '<meta property="og:locale" content="de_DE">',
    `<meta property="og:site_name" content="${attr(config.name)}">`,
    `<meta property="og:title" content="${attr(title)}">`,
    `<meta property="og:description" content="${attr(description)}">`,
    `<meta property="og:url" content="${attr(url)}">`,
    `<meta property="og:image" content="${attr(`${config.url}/${config.ogImage}`)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...structured(html, name, config),
  ];
  return html.replace('</head>', () => `${tags.join('\n')}\n</head>`);
}

export const sitemapXml = (names, config) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${names.filter(indexable).sort().map((name) => `  <url><loc>${attr(address(config, name))}</loc></url>`).join('\n')}
</urlset>
`;

export const robotsTxt = (config) => `User-agent: *
Allow: /
${config.url ? `\nSitemap: ${config.url}/sitemap.xml\n` : ''}`;
