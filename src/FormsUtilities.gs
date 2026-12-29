const INVITATION_DURATION_ERROR = 'Enter a valid positive whole-number invitation duration and select Hours, Days or Months.';

function invitationExpiry_(amount, unit, now = Date.now()) {
  const duration = Number(amount);
  if (!/^\d+$/.test(String(amount)) || !Number.isSafeInteger(duration) || duration < 1 ||
      !['hours','days','months'].includes(unit)) throw new Error(INVITATION_DURATION_ERROR);
  const hour = 60 * 60 * 1000;
  let expiry;
  if (unit === 'months') {
    // Bangladesh time is UTC+06:00. Keep the local time and clamp short months.
    const local = new Date(now + 6 * hour);
    const day = local.getUTCDate();
    local.setUTCDate(1);
    local.setUTCMonth(local.getUTCMonth() + duration);
    const lastDay = new Date(local);
    lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
    local.setUTCDate(Math.min(day, lastDay.getUTCDate()));
    expiry = new Date(local.getTime() - 6 * hour);
  } else {
    expiry = new Date(now + duration * hour * (unit === 'days' ? 24 : 1));
  }
  if (!Number.isFinite(expiry.getTime()) || expiry.getUTCFullYear() > 9999) throw new Error(INVITATION_DURATION_ERROR);
  return expiry.toISOString();
}


function validToken_(token) {
  return typeof token === 'string' && /^(?:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}){2}$/i.test(token);
}


function ensureHeaders_(sheet, headers) {
  if (sheet.getMaxColumns() < headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
  const previous = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
  const used = previous.reduce((last, value, i) => value ? i + 1 : last, 0);
  if (previous.slice(0, used).some((value, i) => value !== headers[i])) {
    throw new Error(sheet.getName() + ' headers need review.');
  }
  if (used < headers.length) sheet.getRange(1, used + 1, 1, headers.length - used).setValues([headers.slice(used)]);
  sheet.setFrozenRows(1);
}


function invitationDigest_(token) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
}


function locked_(action) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return action(); } finally { lock.releaseLock(); }
}

function writeRow_(sheet, row, values, flush = true) {
  const range = sheet.getRange(row, 1, 1, values.length);
  range.setNumberFormat('@');
  range.setValues([values.map(value => /^[=+\-@]/.test(String(value)) ? "'" + value : String(value))]);
  if (flush) SpreadsheetApp.flush();
}
