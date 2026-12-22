(() => {
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Dropdown-Menüs
  const dropdowns = $$('[data-dropdown]');
  const closeDropdowns = (except) => dropdowns.forEach((button) => {
    if (button === except) return;
    button.setAttribute('aria-expanded', 'false');
    document.getElementById(button.dataset.dropdown).hidden = true;
  });
  dropdowns.forEach((button) => button.addEventListener('click', () => {
    const panel = document.getElementById(button.dataset.dropdown);
    closeDropdowns(button);
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
  }));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-dropdown], .menu')) closeDropdowns();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDropdowns();
  });

  // Tabs (mit Pfeiltasten)
  $$('[data-tabs]').forEach((group) => {
    const tabs = $$('[role="tab"]', group);
    const select = (tab) => tabs.forEach((other) => {
      const active = other === tab;
      other.setAttribute('aria-selected', String(active));
      other.tabIndex = active ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !active;
    });
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        const next = tabs[(index + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });

  // Filter und Suche für Karten und Listen
  $$('[data-filterable]').forEach((scope) => {
    const buttons = $$('[data-filter]', scope);
    const search = scope.querySelector('[data-search]');
    const items = $$('[data-item]', scope);
    const empty = scope.querySelector('[data-empty]');
    let category = 'all';
    const apply = () => {
      const term = (search?.value || '').trim().toLowerCase();
      let visible = 0;
      items.forEach((item) => {
        const match = (category === 'all' || item.dataset.item === category)
          && item.textContent.toLowerCase().includes(term);
        item.hidden = !match;
        if (match) visible += 1;
      });
      if (empty) empty.hidden = visible > 0;
    };
    buttons.forEach((button) => button.addEventListener('click', () => {
      category = button.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      apply();
    }));
    search?.addEventListener('input', apply);
  });

  // Preise monatlich / jährlich
  document.querySelector('[data-billing]')?.addEventListener('change', (e) => {
    $$('[data-monthly]').forEach((el) => {
      el.textContent = e.target.checked ? el.dataset.yearly : el.dataset.monthly;
    });
  });

  // Modale Dialoge
  $$('[data-open-modal]').forEach((button) => button.addEventListener('click', () => {
    document.getElementById(button.dataset.openModal).showModal();
  }));

  // Hinweise schließen
  $$('[data-dismiss]').forEach((button) => button.addEventListener('click', () => {
    button.closest('.alert').remove();
  }));

  // Toast
  let timer;
  $$('[data-toast]').forEach((button) => button.addEventListener('click', () => {
    const toast = document.querySelector('[data-toast-box]');
    toast.textContent = button.dataset.toast;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 3000);
  }));

  // Code kopieren
  $$('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);
      button.textContent = 'Kopiert ✓';
    } catch {
      button.textContent = 'Nicht möglich';
    }
  }));

  // Nach oben + Lesefortschritt
  const toTop = document.querySelector('[data-to-top]');
  const progress = document.querySelector('[data-progress]');
  const onScroll = () => {
    if (toTop) toTop.hidden = window.scrollY < 600;
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop?.addEventListener('click', () => window.scrollTo({ top: 0 }));
  onScroll();
})();
