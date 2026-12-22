/* Studio Design System: apply the saved/light theme before first paint.
   External file (not inline) because the CSP is script-src 'self'. Keep in sync
   with src/ds/theme.ts (storage key `ds-theme`). */
(function () {
  try {
    var saved = localStorage.getItem('ds-theme');
    var theme =
      saved === 'light' || saved === 'dark'
        ? saved
        : 'light';
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
  } catch {
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.style.colorScheme = 'light';
  }
})();
