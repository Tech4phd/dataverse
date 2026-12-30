'use strict';

(async script => {
  const status = document.getElementById('dataverse-loading');
  try {
    const slots = Array.from(document.querySelectorAll('template[data-view]'));
    const views = await Promise.all(slots.map(async slot => {
      const response = await fetch(slot.dataset.view, {
        mode: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(15000)
      });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
        throw new Error('Dataverse view unavailable.');
      }
      const view = document.createElement('template');
      view.innerHTML = await response.text();
      return view.content;
    }));
    slots.forEach((slot, index) => slot.replaceWith(views[index]));
    await new Promise((resolve, reject) => {
      const application = document.createElement('script');
      application.src = script.dataset.application;
      application.onload = resolve;
      application.onerror = reject;
      document.body.append(application);
    });
    document.getElementById('dataverse-shell').inert = false;
    status.remove();
  } catch {
    status.textContent = 'Dataverse could not load. Reload this page to try again.';
    status.setAttribute('role', 'alert');
  }
})(document.currentScript);
