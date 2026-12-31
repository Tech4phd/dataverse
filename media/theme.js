// A local visual preference only. No clinical data or identifiers are stored or sent.
(() => {
  'use strict';
  const root = document.documentElement, key = 'phd.dataverse.theme';
  const modes = new Set(['dark', 'light']);
  const readMode = () => {
    try { const saved = localStorage.getItem(key); if (modes.has(saved)) return saved; } catch {}
    return 'dark';
  };
  const updateButtons = () => {
    const dark = root.dataset.dvTheme !== 'light';
    document.querySelectorAll('[data-dv-theme-toggle]').forEach(button => {
      button.textContent = dark ? '☀ Light mode' : '☾ Dark mode';
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', String(!dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    });
  };
  const apply = (mode, persist = false) => {
    if (!modes.has(mode)) return;
    root.dataset.dvTheme = mode;
    if (persist) { try { localStorage.setItem(key, mode); } catch {} }
    updateButtons();
    window.dispatchEvent(new CustomEvent('dataverse-theme-change', {detail:{theme:mode}}));
  };
  const addToggle = target => {
    if (!target || target.querySelector('[data-dv-theme-toggle]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dv-theme-toggle';
    button.dataset.dvThemeToggle = 'true';
    button.addEventListener('click', () => apply(root.dataset.dvTheme === 'light' ? 'dark' : 'light', true));
    target.append(button);
  };
  const mount = () => {
    const header = document.querySelector('body header');
    const target = root.dataset.dvPage === 'main' ? header?.querySelector('nav') || header :
      root.dataset.dvPage === 'photo' ? header?.querySelector('.header-actions') || header : header;
    addToggle(target);
    // Training moves its dashboard toolbar outside its hidden page header.
    if (root.dataset.dvPage === 'training') addToggle(document.getElementById('dashboardActions'));
    updateButtons();
  };
  apply(readMode());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
  window.addEventListener('storage', e => { if (e.key === key) apply(modes.has(e.newValue) ? e.newValue : 'dark'); });
  window.addEventListener('pageshow', () => apply(readMode()));
})();
