import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { applyPreferences } from './preferences';
import { initTheme } from './ds';
import { readLegacyTheme, useStore } from './store';
import './index.css';
import './identity.css';
import './ecosystem-layout.css';

// Apply the detected (or persisted) language and the theme before the first render so
// the opening paint already matches the user agent, instead of flashing the
// Italian-dark default and correcting it after mount.
{
  applyPreferences(useStore.getState().language);
  initTheme(readLegacyTheme);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Auto-update: when a new service worker takes control, reload once so the
  // latest version shows without a manual prompt. Skip the very first install
  // (no previous controller) to avoid an extra reload on first visit.
  const hadController = !!navigator.serviceWorker.controller;
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing || !hadController) return;
    refreshing = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      /* Offline installation is optional. */
    });
  });
}
