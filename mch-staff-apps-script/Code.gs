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

const sheetConnectorErrors = [
  'Enter a valid Google Sheets URL or spreadsheet ID.',
  'The deployment account cannot access or edit that Google Sheet.',
  'The destination already contains this tab. Choose a spreadsheet without that tab.',
  'The connected Google Sheet or its response tab is unavailable.'
];

function connectorSpreadsheetId_(value) {
  const input=typeof value==='string'?value.trim():'';
  const id=input.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:[/?#]|$)/)?.[1]||input;
  if(!/^[\w-]{20,100}$/.test(id))throw new Error(sheetConnectorErrors[0]);
  return id;
}

function connectorOpen_(id) {
  try { return SpreadsheetApp.openById(id); }
  catch { throw new Error(sheetConnectorErrors[1]); }
}

function connectorCopy_(source,destination,name,initialize) {
  if(source?.getParent().getId()===destination.getId()){
    return source;
  }
  if(destination.getSheetByName(name))throw new Error(sheetConnectorErrors[2]);
  let target;
  try {
    target=source?source.copyTo(destination):destination.insertSheet(name);
    if(source)target.setName(name);
    initialize(target);
    SpreadsheetApp.flush();
    return target;
  } catch(error) {
    // This tab was created by this operation and is not yet an active destination.
    if(target)try {destination.deleteSheet(target);} catch {}
    throw new Error(sheetConnectorErrors[1]);
  }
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
    const { action, args, gateway } = JSON.parse(raw);
    if (!Array.isArray(args)) throw new Error('Invalid request.');
    let data;
    switch (action) {
      case 'status': data = { service: 'mch-staff-contacts' }; break;
      case 'sheetConnector': data = mchSheetConnector_(gateway,args[0]); break;
      case 'designations': data = designationSuggestions_(connectorOpen_(mchWorkbookId_()).getSheetByName(mchSheetName), args[0]); break;
      case 'submit': data = saveContact_(args[0], args[1]); break;
      default: throw new Error('Invalid request.');
    }
    envelope = { ok: true, data };
  } catch(error) {
    envelope = {ok:false,error:sheetConnectorErrors.includes(error.message)?error.message:'Unable to complete the request.'};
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

function saveContact_(id, input) {
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) throw new Error('Invalid submission.');
  const { values, errors } = mchCheck(input);
  if (Object.keys(errors).length) return { errors };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const workbook=connectorOpen_(mchWorkbookId_());
    const existing=workbook.getSheetByName(mchSheetName);
    if(!existing&&PropertiesService.getScriptProperties().getProperty('MCH_RESPONSE_SPREADSHEET_ID'))throw new Error(sheetConnectorErrors[3]);
    const sheet=existing||workbook.insertSheet(mchSheetName);
    ensureMchHeaders_(sheet);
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

function ensureMchHeaders_(sheet) {
  if (!sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, mchHeaders.length).setValues([mchHeaders])
      .setBackground('#113d64').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  const [headers] = sheet.getRange(1, 1, 1, mchHeaders.length).getValues();
  if (headers.some((header,i)=>header!==mchHeaders[i]))throw new Error('Unexpected staff register layout.');
}

function mchWorkbookId_() {
  const settings=PropertiesService.getScriptProperties();
  return settings.getProperty('MCH_RESPONSE_SPREADSHEET_ID')||settings.getProperty('MCH_CONTACT_SPREADSHEET_ID');
}

function mchSheetConnector_(provided,value) {
  const settings=PropertiesService.getScriptProperties();
  const secret=settings.getProperty('MCH_SHEET_GATEWAY_SECRET');
  if(!/^[a-f0-9]{64}$/.test(secret||'')||typeof provided!=='string'||provided.length!==secret.length)throw new Error('Invalid request.');
  let difference=0;
  for(let i=0;i<secret.length;i++)difference|=secret.charCodeAt(i)^provided.charCodeAt(i);
  if(difference)throw new Error('Invalid request.');
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const active=mchWorkbookId_();
    if(value===undefined||value===null)return {spreadsheetId:active};
    const id=connectorSpreadsheetId_(value);
    if(id===active)return {spreadsheetId:id};
    const sheet=connectorOpen_(active).getSheetByName(mchSheetName);
    if(!sheet&&settings.getProperty('MCH_RESPONSE_SPREADSHEET_ID'))throw new Error(sheetConnectorErrors[3]);
    connectorCopy_(sheet,connectorOpen_(id),mchSheetName,ensureMchHeaders_);
    settings.setProperty('MCH_RESPONSE_SPREADSHEET_ID',id);
    return {spreadsheetId:id};
  } finally {lock.releaseLock();}
}
