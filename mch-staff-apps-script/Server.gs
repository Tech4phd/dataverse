const mchSheetName = 'Staff Contacts';
const mchHeaders = ['Submission ID', 'Submitted at', 'Full name', 'Nick name', 'Institution', 'Designation',
  'Working station', 'Sub department', 'Responsibilities', 'Primary contact number', 'Secondary contact number',
  'Primary email', 'Optional email', 'Other comments', 'Consent'];

function doPost(event) {
  let envelope;
  try {
    const raw = event?.postData?.contents;
    if (!raw || raw.length > 12000) throw new Error('Invalid request.');
    const { action, args } = JSON.parse(raw);
    if (!Array.isArray(args)) throw new Error('Invalid request.');
    const workbook = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('MCH_CONTACT_SPREADSHEET_ID'));
    let data;
    switch (action) {
      case 'status': data = { service: 'mch-staff-contacts' }; break;
      case 'designations': data = designationSuggestions_(workbook.getSheetByName(mchSheetName), args[0]); break;
      case 'submit': data = saveContact_(workbook, args[0], args[1]); break;
      default: throw new Error('Invalid request.');
    }
    envelope = { ok: true, data };
  } catch {
    envelope = { ok: false, error: 'Unable to complete the request.' };
  }
  return ContentService.createTextOutput(JSON.stringify(envelope)).setMimeType(ContentService.MimeType.JSON);
}

function designationKey_(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}

function designationTitles_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return new Map();
  if (sheet.getRange(1, 6).getValue() !== 'Designation') throw new Error('Unexpected staff register layout.');
  const titles = new Map();
  for (const [title] of sheet.getRange(2, 6, sheet.getLastRow() - 1, 1).getDisplayValues()) {
    if (!/^[\p{L}\p{M}][\p{L}\p{M}\p{N} .,&()/’'\-]{0,119}$/u.test(title)) continue;
    const key = designationKey_(title);
    if (!titles.has(key)) titles.set(key, title);
  }
  return titles;
}

function designationSuggestions_(sheet, query) {
  if (typeof query !== 'string' || query.length > 120) return [];
  const key = designationKey_(query);
  if (key.length < 2) return [];
  const titles = [...designationTitles_(sheet)];
  const terms = key.split(' ');
  return titles.filter(([title]) => terms.every(term => title.includes(term)))
    .sort(([a], [b]) => Number(b.startsWith(key)) - Number(a.startsWith(key)) || a.localeCompare(b))
    .slice(0, 8).map(([, title]) => title);
}

function saveContact_(workbook, id, input) {
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) throw new Error('Invalid submission.');
  const { values, errors } = mchCheck(input);
  if (Object.keys(errors).length) return { errors };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = workbook.getSheetByName(mchSheetName) || workbook.insertSheet(mchSheetName);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, mchHeaders.length).setValues([mchHeaders])
        .setBackground('#113d64').setFontColor('#ffffff').setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    const [headers] = sheet.getRange(1, 1, 1, mchHeaders.length).getValues();
    if (headers.some((header, i) => header !== mchHeaders[i])) throw new Error('Unexpected staff register layout.');
    const rows = sheet.getLastRow() - 1;
    if (rows && sheet.getRange(2, 1, rows, 1).createTextFinder(id).matchEntireCell(true).findNext()) return { receipt: id };
    values.designation = designationTitles_(sheet).get(designationKey_(values.designation)) || values.designation;
    const asText = value => value ? "'" + value : '';
    sheet.appendRow([id, new Date(), ...Object.keys(mchFields).map(name => asText(values[name])), 'Consented']);
    SpreadsheetApp.flush();
    return { receipt: id };
  } finally {
    lock.releaseLock();
  }
}
