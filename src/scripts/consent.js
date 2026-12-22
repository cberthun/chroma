// Einwilligung: Skripte mit type="text/plain" data-consent="analytics" starten erst nach Zustimmung.
(() => {
  const banner = document.getElementById('consent');
  if (!banner) return;
  const key = 'chroma-consent';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch { /* z. B. privater Modus */ }

  const activate = () => document.querySelectorAll('script[type="text/plain"][data-consent]').forEach((blocked) => {
    const script = document.createElement('script');
    [...blocked.attributes].forEach(({ name, value }) => {
      if (name !== 'type' && name !== 'data-consent') script.setAttribute(name, value);
    });
    script.textContent = blocked.textContent;
    blocked.replaceWith(script);
  });

  if (choice === 'all') activate();
  banner.hidden = choice !== null;

  banner.querySelectorAll('[data-consent-choice]').forEach((button) => button.addEventListener('click', () => {
    const withdrawn = choice === 'all' && button.dataset.consentChoice === 'necessary';
    choice = button.dataset.consentChoice;
    try { localStorage.setItem(key, choice); } catch { /* gilt dann nur bis zum Neuladen */ }
    banner.hidden = true;
    // Bereits gestartete Skripte lassen sich nur durch Neuladen beenden
    if (withdrawn) window.location.reload();
    else if (choice === 'all') activate();
  }));

  // „Cookie-Einstellungen“ im Footer öffnet den Hinweis erneut
  document.querySelectorAll('[data-consent-open]').forEach((button) => {
    button.closest('[hidden]')?.removeAttribute('hidden');
    button.addEventListener('click', () => { banner.hidden = false; });
  });
})();
