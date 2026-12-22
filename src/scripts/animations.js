(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  // Karten ohne eigene Markierung ebenfalls einblenden, gestaffelt pro Raster
  $$('main:not(.app-main) .grid > a, main:not(.app-main) .grid > article').forEach((el) => el.classList.add('reveal'));
  $$('main .grid').forEach((grid) => {
    $$(':scope > .reveal', grid).forEach((el, i) => el.style.setProperty('--delay', `${(i % 4) * 90}ms`));
  });

  const seen = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    seen.unobserve(entry.target);
    if (entry.target.matches('.reveal')) entry.target.classList.add('is-visible');
    else countUp(entry.target);
  }), { threshold: 0.15 });
  $$('.reveal').forEach((el) => seen.observe(el));

  // Zahlen hochzählen (deutsches Format: 1.290 / 99,98)
  function countUp(el) {
    const text = el.textContent;
    const match = text.match(/\d[\d.]*(,\d+)?/);
    if (!match) return;
    const target = Number(match[0].replace(/\./g, '').replace(',', '.'));
    const decimals = match[1] ? match[1].length - 1 : 0;
    const format = new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: match[0].includes('.'),
    });
    let start;
    const frame = (time) => {
      start ??= time;
      const t = Math.min((time - start) / 1200, 1);
      el.textContent = t < 1 ? text.replace(match[0], format.format(target * (1 - (1 - t) ** 3))) : text;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  // Jahreszahlen wie 2018 bleiben stehen
  $$('main dd, [data-count]')
    .filter((el) => !el.children.length && !/^\s*(19|20)\d\d\s*$/.test(el.textContent))
    .forEach((el) => seen.observe(el));

  // Kundenlogos als Laufband
  const marquee = document.querySelector('[data-marquee]');
  if (marquee) {
    [...marquee.children].forEach((child) => {
      const copy = child.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      marquee.append(copy);
    });
  }
})();
