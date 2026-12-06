function doGet() {
  return HtmlService.createHtmlOutput(dataverseHtml).setTitle('PHD Dataverse');
}

// The Dataverse website calls this endpoint without a Google browser session.
function doPost(event) {
  let result;
  try {
    const body = event?.postData?.contents;
    if (typeof body !== 'string' || body.length > 128000) throw new Error('Invalid request.');
    const { action, args } = JSON.parse(body);
    if (!Array.isArray(args)) throw new Error('Invalid request.');
    let data;
    switch (action) {
      case 'status': data = { version: 1 }; break;
      case 'login': data = login(args[0], args[1]); break;
      case 'logout': logout(args[0]); data = null; break;
      case 'saveRecord': data = saveRecord(args[0], args[1], args[2], args[3]); break;
      case 'listRecords': data = listRecords(args[0], args[1], args[2]); break;
      default: throw new Error('Invalid request.');
    }
    result = { ok: true, data };
  } catch (error) {
    const expired = error.message === 'Sign in again.';
    result = { ok: false, error: expired ? 'Sign in again.' : 'Dataverse could not complete the request.' };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function saveRecord(token, tab, input, requestId) {
  const operator = operator_(token, tab, 'write');
  const register = schema.registers.find(item => item.tab === tab);
  if (!register || typeof requestId !== 'string' || !/^[\da-f-]{36}$/i.test(requestId)) {
    throw new Error('Invalid register or submission ID.');
  }
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
  const result = checkRecord(register, input, today);
  if (Object.keys(result.errors).length) return { errors: result.errors };
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const fields = fieldsFor(register);
  const headers = headers_(register);
  const serialKey = result.values.c1.toLowerCase();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = workbook.getSheetByName(tab) || workbook.insertSheet(tab);
    if (!sheet.getLastRow()) {
      const missingColumns = headers.length - sheet.getMaxColumns();
      if (missingColumns > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), missingColumns);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    verifyHeaders_(sheet, headers);
    const count = sheet.getLastRow() - 1;
    if (count > 0) {
      const match = (column, value) => sheet.getRange(2, column, count, 1)
        .createTextFinder(value).matchCase(true).matchEntireCell(true).findNext();
      const prior = match(1, requestId);
      if (prior && sheet.getRange(prior.getRow(), 3).getValue() === operator.userId) return { ok: true, id: requestId };
      if (prior || match(5, serialKey)) return { errors: { c1: 'This serial number already exists in this register.' } };
    }
    const cell = value => typeof value === 'string' && value !== '' ? "'" + value : (value ?? '');
    sheet.appendRow([requestId, new Date(), operator.userId, cell(result.warnings.join(' | ')), cell(serialKey),
      ...fields.map(field => cell(result.values[field.id]))]);
    SpreadsheetApp.flush();
    return { ok: true, id: requestId };
  } finally {
    lock.releaseLock();
  }
}

function headers_(register) {
  return ['Submission ID', 'Submitted at', 'Submitted by', 'DQA flags', 'Serial key', ...fieldsFor(register).map(field => field.label)];
}

function verifyHeaders_(sheet, headers) {
  const actual = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  if (actual.some((header, index) => header !== headers[index])) {
    throw new Error('This tab has unexpected headers. Contact your PHD administrator.');
  }
}

function listRecords(token, tab, cursor) {
  const operator = operator_(token, tab, 'read');
  const register = schema.registers.find(item => item.tab === tab);
  const sheet = SpreadsheetApp.openById(operator.spreadsheetId).getSheetByName(tab);
  if (!sheet || sheet.getLastRow() < 2) return { records: [], next: null };
  const headers = headers_(register);
  verifyHeaders_(sheet, headers);
  if (cursor !== null && (!Number.isSafeInteger(cursor) || cursor < 2)) throw new Error('Invalid page.');
  const end = Math.min(cursor ?? sheet.getLastRow(), sheet.getLastRow());
  const begin = Math.max(2, end - 49);
  const records = sheet.getRange(begin, 1, end - begin + 1, headers.length).getDisplayValues()
    .reverse().filter(row => row[0] && (operator.readScope === 'all' || row[2] === operator.userId))
    .map(row => ({ receipt: row[0], submitted: row[1], operator: row[2], flags: row[3], values: row.slice(5) }));
  return { records, next: begin > 2 ? begin - 1 : null };
}
