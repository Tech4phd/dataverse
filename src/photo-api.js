const photoSessionKey = 'phd.photo-session-handoff';
const photoArchiveUrl = 'https://tech4phd.github.io/dataverse/photo-archive/';
const photoApiUrl = 'https://script.google.com/macros/s/AKfycbx1ss06ae2qBYjsum5ma-xviswhqj7uTXRBdaOivbzFD7oGwTdh9ploX5X7NbXw1sgOFg/exec';

async function callPhotoApi(action, ...args) {
  const response = await fetch(photoApiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ action, args }),
    signal: AbortSignal.timeout(action === 'status' ? 8000 : 90000)
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Photo sign-in is unavailable. Try again in a moment.');
  }
  const result = await response.json();
  if (result.ok !== true) throw new Error(result.error || 'The photo request failed.');
  return result.data;
}

function consumePhotoSession() {
  try {
    const value = sessionStorage.getItem(photoSessionKey);
    sessionStorage.removeItem(photoSessionKey);
    const handoff = JSON.parse(value);
    if (handoff?.expires > Date.now() && handoff.session?.token &&
        /^[\w-]{43}$/.test(handoff.session.token) && ['chw', 'admin'].includes(handoff.session.role)) {
      return handoff.session;
    }
  } catch {
    // Browsers with storage disabled can still show the sign-in link.
  }
  return null;
}
