// Nur Oberfläche: keine Anmeldung, keine Daten werden gesendet oder gespeichert.
(() => {
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const sidebar = document.querySelector('[data-sidebar]');
  const backdrop = document.querySelector('[data-backdrop]');
  const toggle = document.querySelector('[data-sidebar-toggle]');
  const setSidebar = (open) => {
    sidebar.classList.toggle('max-lg:-translate-x-full', !open);
    sidebar.classList.toggle('max-lg:invisible', !open);
    backdrop.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle?.addEventListener('click', () => setSidebar(toggle.getAttribute('aria-expanded') !== 'true'));
  backdrop?.addEventListener('click', () => setSidebar(false));

  const page = document.body.dataset.page;
  $$(`[data-side="${page}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));

  const groups = $$('[data-side-group]');
  let closed = [];
  try { closed = JSON.parse(localStorage.getItem('chroma-side-closed')) || []; } catch { /* z. B. privater Modus */ }
  groups.forEach((group) => {
    const name = group.dataset.sideGroup;
    group.open = !closed.includes(name) || Boolean(group.querySelector('[aria-current="page"]'));
    group.querySelector('summary').addEventListener('click', () => {
      closed = closed.filter((other) => other !== name);
      if (group.open) closed.push(name);
      try { localStorage.setItem('chroma-side-closed', JSON.stringify(closed)); } catch { /* gilt dann nur bis zum Neuladen */ }
    });
  });

  const palette = document.getElementById('palette');
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar && toggle?.getAttribute('aria-expanded') === 'true') setSidebar(false);
    if (palette && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!palette.open) palette.showModal();
    }
  });

  $$('[data-next], [data-save]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.dataset.next) { window.location.href = form.dataset.next; return; }
    const box = document.querySelector('[data-toast-box]');
    box.textContent = form.dataset.save;
    box.hidden = false;
    setTimeout(() => { box.hidden = true; }, 3000);
  }));

  $$('[data-print]').forEach((button) => button.addEventListener('click', () => window.print()));

  $$('[data-tracker]').forEach((root) => {
    const form = root.querySelector('form');
    const button = root.querySelector('[data-timer]');
    const { customer, task, duration } = form.elements;
    const today = document.querySelector('[data-time-today]');
    const rows = document.querySelector('[data-entries] tbody');
    const pad = (n) => String(n).padStart(2, '0');
    const format = (minutes) => `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`;
    const parse = (text) => text.split(':').reduce((h, m) => Number(h) * 60 + Number(m));
    let start = 0;
    let interval;
    const stop = () => {
      clearInterval(interval);
      // Angefangene Minuten zählen voll
      duration.value = format(Math.max(1, Math.ceil((Date.now() - start) / 60000)));
      start = 0;
      button.textContent = 'Timer starten';
      button.setAttribute('aria-pressed', 'false');
    };
    button.addEventListener('click', () => {
      if (start) { stop(); return; }
      start = Date.now();
      const tick = () => {
        const s = Math.floor((Date.now() - start) / 1000);
        button.textContent = `Stopp ${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
      };
      tick();
      interval = setInterval(tick, 1000);
      button.setAttribute('aria-pressed', 'true');
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const internal = customer.value === 'Intern';
      const row = rows.insertRow(0);
      [new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }), customer.value, task.value, duration.value]
        .forEach((text) => { row.insertCell().textContent = text; });
      const badge = document.createElement('span');
      badge.className = internal ? 'badge badge-neutral' : 'badge badge-success';
      badge.textContent = internal ? 'Intern' : '✓ Abrechenbar';
      row.insertCell().append(badge);
      today.textContent = format(parse(today.textContent) + parse(duration.value));
      const count = document.querySelector('[data-time-count]');
      count.textContent = Number(count.textContent) + 1;
      task.value = '';
      duration.value = '';
    });
    // Ein laufender Timer wird beim Eintragen zuerst gestoppt
    form.querySelector('[type="submit"]').addEventListener('click', () => { if (start) stop(); });
  });

  $$('[data-otp]').forEach((group) => {
    const fields = $$('input', group);
    fields.forEach((field, i) => {
      field.addEventListener('input', () => {
        field.value = field.value.replace(/\D/g, '').slice(-1);
        if (field.value) fields[i + 1]?.focus();
      });
      field.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !field.value) fields[i - 1]?.focus();
      });
      field.addEventListener('paste', (e) => {
        e.preventDefault();
        const digits = e.clipboardData.getData('text').replace(/\D/g, '');
        fields.forEach((f, n) => { f.value = digits[n] || ''; });
      });
    });
  });

  $$('[data-select-all]').forEach((all) => {
    const rows = $$('tbody input[type="checkbox"]', all.closest('table'));
    const count = document.querySelector('[data-selected]');
    const update = () => {
      const n = rows.filter((r) => r.checked).length;
      all.checked = n === rows.length;
      all.indeterminate = n > 0 && n < rows.length;
      if (count) count.textContent = n ? `${n} ausgewählt` : '';
    };
    all.addEventListener('change', () => { rows.forEach((r) => { r.checked = all.checked; }); update(); });
    rows.forEach((r) => r.addEventListener('change', update));
  });

  $$('[data-chart]').forEach((chart) => {
    const data = JSON.parse(chart.dataset.chart);
    const cross = chart.querySelector('[data-cross]');
    const tip = chart.querySelector('[data-tip]');
    let index = data.length - 1;
    const show = (i) => {
      index = Math.max(0, Math.min(data.length - 1, i));
      const [day, opened, solved] = data[index];
      const x = (index / (data.length - 1)) * 100;
      cross.style.left = `${x}%`;
      tip.style.left = `${x}%`;
      tip.style.translate = x > 60 ? 'calc(-100% - 8px)' : '8px';
      tip.innerHTML = `<p class="font-medium">${day}</p><p>Neu: <strong>${opened}</strong></p><p>Gelöst: <strong>${solved}</strong></p>`;
      cross.hidden = tip.hidden = false;
    };
    const hide = () => { cross.hidden = tip.hidden = true; };
    chart.addEventListener('pointermove', (e) => {
      const box = chart.getBoundingClientRect();
      show(Math.round(((e.clientX - box.left) / box.width) * (data.length - 1)));
    });
    chart.addEventListener('pointerleave', hide);
    chart.addEventListener('focus', () => show(index));
    chart.addEventListener('blur', hide);
    chart.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  });
})();
