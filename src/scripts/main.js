(() => {
  const root = document.documentElement;
  const save = (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* z. B. privater Modus */ }
  };

  // Hell / Dunkel
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const dark = root.classList.toggle('dark');
      save('chroma-theme', dark ? 'dark' : 'light');
    });
  });

  // Akzentfarbe
  const swatches = document.querySelectorAll('[data-set-accent]');
  const markAccent = () => {
    const active = root.dataset.accent || 'violet';
    swatches.forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.setAccent === active)));
  };
  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      root.dataset.accent = swatch.dataset.setAccent;
      save('chroma-accent', swatch.dataset.setAccent);
      markAccent();
    });
  });
  markAccent();

  // Mobiles Menü
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', () => setMenu(menu.hidden));
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu && !menu.hidden) { setMenu(false); toggle.focus(); }
  });

  // Aktive Seite in der Navigation markieren
  const page = document.body.dataset.page;
  document.querySelectorAll(`[data-nav="${page}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));

  // Elemente beim Scrollen einblenden
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    items.forEach((el) => observer.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-visible'));
  }

  // Formulare: Demo ohne Versand
  document.querySelectorAll('[data-demo-form]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = e.target.querySelector('[data-form-status]');
    status.textContent = 'Demo-Modus: Es wurde nichts gesendet. Binde hier dein eigenes Formular-Backend an.';
    e.target.reset();
  }));

  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
