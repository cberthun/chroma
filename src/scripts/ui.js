// Zusätzliche Komponenten. Alles läuft nur im Browser, nichts wird gesendet.
(() => {
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

  // Seitensuche mit Strg/Cmd + K
  const search = document.getElementById('site-search');
  document.addEventListener('keydown', (e) => {
    if (search && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!search.open) search.showModal();
    }
  });

  // Karussell
  $$('[data-carousel]').forEach((root) => {
    const track = root.querySelector('[data-track]');
    const move = (dir) => track.scrollBy({ left: dir * track.clientWidth, behavior: 'smooth' });
    root.querySelector('[data-prev]').addEventListener('click', () => move(-1));
    root.querySelector('[data-next-slide]').addEventListener('click', () => move(1));
  });

  // Schritt-für-Schritt-Assistent
  $$('[data-stepper]').forEach((root) => {
    const panels = $$('[data-step]', root);
    const marks = $$('[data-step-mark]', root);
    const back = root.querySelector('[data-back]');
    const next = root.querySelector('[data-forward]');
    let current = 0;
    const show = () => {
      panels.forEach((p, i) => { p.hidden = i !== current; });
      marks.forEach((m, i) => {
        m.classList.toggle('bg-accent', i <= current);
        m.classList.toggle('bg-ink/10', i > current);
      });
      back.disabled = current === 0;
      next.textContent = current === panels.length - 1 ? 'Von vorn' : 'Weiter';
    };
    back.addEventListener('click', () => { current -= 1; show(); });
    next.addEventListener('click', () => { current = (current + 1) % panels.length; show(); });
    show();
  });

  // Schlagworte
  $$('[data-tags]').forEach((root) => {
    const input = root.querySelector('input');
    root.addEventListener('click', (e) => e.target.closest('[data-tag]')?.remove());
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      const tag = document.createElement('button');
      tag.type = 'button';
      tag.className = 'chip';
      tag.dataset.tag = '';
      tag.textContent = `${value} ✕`;
      input.before(tag);
      input.value = '';
    });
  });

  // Dateiablage (zeigt nur die Namen an)
  $$('[data-dropzone]').forEach((zone) => {
    const input = zone.querySelector('input[type="file"]');
    const list = zone.parentElement.querySelector('[data-files]');
    const render = (files) => {
      list.replaceChildren(...[...files].map((file) => {
        const li = document.createElement('li');
        li.textContent = `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB`;
        return li;
      }));
    };
    input.addEventListener('change', () => render(input.files));
    ['dragenter', 'dragover'].forEach((type) => zone.addEventListener(type, (e) => {
      e.preventDefault();
      zone.classList.add('border-accent');
    }));
    ['dragleave', 'drop'].forEach((type) => zone.addEventListener(type, (e) => {
      e.preventDefault();
      zone.classList.remove('border-accent');
      if (type === 'drop') render(e.dataTransfer.files);
    }));
  });

  // Sternebewertung
  $$('[data-rating]').forEach((root) => {
    const stars = $$('button', root);
    stars.forEach((star, i) => star.addEventListener('click', () => {
      stars.forEach((s, n) => {
        s.classList.toggle('text-amber-500', n <= i);
        s.classList.toggle('text-ink/20', n > i);
        s.setAttribute('aria-pressed', String(n === i));
      });
    }));
  });

  // Countdown
  $$('[data-countdown]').forEach((root) => {
    const end = Date.now() + Number(root.dataset.countdown) * 86400000;
    const tick = () => {
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      $$('[data-unit]', root).forEach((el, i) => { el.textContent = String(parts[i]).padStart(2, '0'); });
    };
    tick();
    setInterval(tick, 1000);
  });

  // Vorher/Nachher-Regler
  $$('[data-compare]').forEach((root) => {
    const top = root.querySelector('[data-compare-top]');
    root.querySelector('input').addEventListener('input', (e) => {
      top.style.clipPath = `inset(0 ${100 - e.target.value}% 0 0)`;
    });
  });

  // Preisrechner (Beispielwerte)
  $$('[data-calculator]').forEach((root) => {
    const users = root.querySelector('[name="users"]');
    const servers = root.querySelector('[name="servers"]');
    const update = () => {
      root.querySelector('[data-out="users"]').textContent = users.value;
      root.querySelector('[data-out="servers"]').textContent = servers.value;
      root.querySelector('[data-out="total"]').textContent = euro.format(190 + users.value * 12 + servers.value * 45);
    };
    root.addEventListener('input', update);
    update();
  });

  // Passwort anzeigen und Stärke schätzen (nur Anzeige)
  $$('[data-password]').forEach((root) => {
    const input = root.querySelector('input');
    const button = root.querySelector('button');
    const meter = root.querySelector('progress');
    const label = root.querySelector('[data-strength]');
    button.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.textContent = show ? 'Verbergen' : 'Anzeigen';
    });
    input.addEventListener('input', () => {
      const v = input.value;
      const score = [v.length >= 8, v.length >= 14, /[a-z]/.test(v) && /[A-Z]/.test(v), /[\d\W]/.test(v)].filter(Boolean).length;
      meter.value = score;
      label.textContent = ['–', 'schwach', 'mäßig', 'gut', 'stark'][score];
    });
  });

  // Zeichenzähler
  $$('[data-counter]').forEach((root) => {
    const field = root.querySelector('textarea');
    const out = root.querySelector('output');
    field.addEventListener('input', () => { out.textContent = `${field.value.length} / ${field.maxLength}`; });
  });

  // Sortierbare Tabellen
  $$('[data-sortable]').forEach((table) => {
    const body = table.querySelector('tbody');
    $$('th button', table).forEach((button) => button.addEventListener('click', () => {
      const th = button.closest('th');
      const index = th.cellIndex;
      const asc = th.getAttribute('aria-sort') !== 'ascending';
      $$('th', table).forEach((h) => h.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
      [...body.rows]
        .sort((a, b) => a.cells[index].textContent.localeCompare(b.cells[index].textContent, 'de', { numeric: true }) * (asc ? 1 : -1))
        .forEach((row) => body.append(row));
    }));
  });

  // Bildergalerie mit Vergrößerung
  $$('[data-lightbox]').forEach((button) => button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.lightbox);
    dialog.querySelector('img').src = button.querySelector('img').src;
    dialog.showModal();
  }));

  // Cookie-Hinweis (Vorschau, setzt keine Cookies)
  $$('[data-show]').forEach((button) => button.addEventListener('click', () => {
    document.getElementById(button.dataset.show).hidden = false;
  }));
  $$('[data-hide]').forEach((button) => button.addEventListener('click', () => {
    document.getElementById(button.dataset.hide).hidden = true;
  }));
})();
