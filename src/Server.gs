function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('PHD Dataverse');
}

function operator_() {
  const settings = PropertiesService.getScriptProperties();
  const email = Session.getActiveUser().getEmail().toLowerCase();
  const allowed = (settings.getProperty('ALLOWED_EMAILS') || '').toLowerCase().split(',').map(value => value.trim());
  if (!email || !allowed.includes(email)) throw new Error('This Google account is not authorized for PHD Dataverse.');
  const spreadsheetId = settings.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId) throw new Error('The PHD data store has not been configured.');
  return { email, spreadsheetId };
}

function openSession() {
  return { email: operator_().email };
}

function saveRecord(tab, input, requestId) {
  const operator = operator_();
  const register = schema.registers.find(item => item.tab === tab);
  if (!register || typeof requestId !== 'string' || !/^[\da-f-]{36}$/i.test(requestId)) {
    throw new Error('Invalid register or submission ID.');
  }
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
  const result = checkRecord(register, input, today);
  if (Object.keys(result.errors).length) return { errors: result.errors };
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const fields = fieldsFor(register);
  const headers = ['Submission ID', 'Submitted at', 'Submitted by', 'DQA flags', 'Serial key', ...fields.map(field => field.label)];
  const serialKey = result.values.c1.toLowerCase();
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = workbook.getSheetByName(tab) || workbook.insertSheet(tab);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    const actual = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    if (actual.some((header, index) => header !== headers[index])) {
      throw new Error('This tab has unexpected headers. Contact your PHD administrator.');
    }
    const count = sheet.getLastRow() - 1;
    if (count > 0) {
      const match = (column, value) => sheet.getRange(2, column, count, 1)
        .createTextFinder(value).matchCase(true).matchEntireCell(true).findNext();
      const prior = match(1, requestId);
      if (prior && sheet.getRange(prior.getRow(), 3).getValue() === operator.email) return { ok: true, id: requestId };
      if (prior || match(5, serialKey)) return { errors: { c1: 'This serial number already exists in this register.' } };
    }
    const cell = value => typeof value === 'string' && value !== '' ? "'" + value : (value ?? '');
    sheet.appendRow([requestId, new Date(), operator.email, cell(result.warnings.join(' | ')), cell(serialKey),
      ...fields.map(field => cell(result.values[field.id]))]);
    SpreadsheetApp.flush();
    return { ok: true, id: requestId };
  } finally {
    lock.releaseLock();
  }
}
