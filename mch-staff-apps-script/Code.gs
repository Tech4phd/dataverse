const mchInstitutions = ['Save The Children', 'PHD'];
const mchStations = ['Camp-21', 'Camp-4', 'Camp-5', 'Camp-12', 'PHD-Cox-Office', 'SCI-Cox-Office'];
const mchFields = {
  fullName: 120, nickName: 80, institution: 40, designation: 120, station: 40,
  department: 120, responsibilities: 350, phone: 11, secondaryPhone: 25,
  email: 254, secondaryEmail: 254, comments: 750
};
const mchRequired = ['fullName', 'institution', 'designation', 'station', 'department', 'responsibilities', 'phone', 'email'];
const mchEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mchCheck(input) {
  const values = {};
  const errors = {};
  for (const [name, limit] of Object.entries(mchFields)) {
    const raw = input?.[name];
    const value = typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
    values[name] = value;
    if (!value && mchRequired.includes(name)) errors[name] = 'Complete this field.';
    if (value.length > limit) errors[name] = 'Keep this within ' + limit + ' characters.';
  }
  if (values.institution && !mchInstitutions.includes(values.institution)) errors.institution = 'Choose an institution.';
  if (values.station && !mchStations.includes(values.station)) errors.station = 'Choose a working station.';
  if (values.phone && !/^01[0-9]{9}$/.test(values.phone)) errors.phone = 'Enter 11 digits starting with 01.';
  if (values.secondaryPhone && !/^\+?[0-9][0-9 ().-]{5,24}$/.test(values.secondaryPhone)) errors.secondaryPhone = 'Enter a valid contact number.';
  for (const name of ['email', 'secondaryEmail']) {
    if (values[name] && !mchEmail.test(values[name])) errors[name] = 'Enter a valid email address.';
  }
  if (values.designation && !/^[\p{L}\p{M}][\p{L}\p{M}\p{N} .,&()/’'\-]*$/u.test(values.designation)) {
    errors.designation = 'Enter a job title using letters, numbers, and standard punctuation.';
  }
  if (input?.consent !== true) errors.consent = 'Confirm consent before submitting.';
  return { values, errors };
}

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
