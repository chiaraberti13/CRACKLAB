/* Studio Design System: apply the saved/system theme before first paint.
   External file (not inline) because the CSP is script-src 'self'. Keep in sync
   with src/ds/theme.ts (storage key `ds-theme`). */
(function () {
  try {
    var saved = localStorage.getItem('ds-theme');
    var theme =
      saved === 'light' || saved === 'dark'
        ? saved
        : window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark';
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
  } catch {
    /* storage blocked: Dark is the CSS default */
  }
})();
