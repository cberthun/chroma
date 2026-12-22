// Läuft im <head>, damit es beim Laden nicht aufblitzt
(function () {
  var root = document.documentElement;
  var theme = null;
  var accent = null;
  try {
    theme = localStorage.getItem('chroma-theme');
    accent = localStorage.getItem('chroma-accent');
  } catch (e) {}
  if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    root.classList.add('dark');
  }
  if (accent) root.dataset.accent = accent;
  root.classList.add('js');
})();
