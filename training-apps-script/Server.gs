const BOOK = '1SA_lPo7cq0FkZ3sYnlmUGydZ2C1kCBOn3rerGjuPZ5w';
const HEADERS = {
  Trainings: ['id','topic','type','project','start','end','mode','venue','target'],
  Directory: ['id','type','name','role','posting'],
  'Training Invitations': ['trainingId','tokenDigest','expiresAt','createdBy'],
  'Training Register': ['form','trainingId','participantId','topic','project','start','end','type','name','role','posting','submitted','verification','attendance','reviewer','reviewed'],
  'Review History': ['form','time','reviewer','verificationBefore','verificationAfter','attendanceBefore','attendanceAfter']
};

const TRAINING_PAGE = 'https://tech4phd.github.io/dataverse/training-tracker/';
const SESSION_KEY = 'training-staff:';
const SESSION_SECONDS = 1800;
const INVITATION_MS = 2 * 60 * 60 * 1000;

function doGet(event) {
  const params = event?.parameter || {};
  let destination = TRAINING_PAGE;
  if (params.invite) destination += '#invite=' + encodeURIComponent(params.invite);
  let message = 'Open the Training Tracker on GitHub Pages.';
  if (params.access === 'staff') {
    const identity = access_(Session.getActiveUser().getEmail());
    if (identity.read) {
      const token = Utilities.getUuid() + Utilities.getUuid();
      CacheService.getScriptCache().put(SESSION_KEY + token, identity.email, SESSION_SECONDS);
      destination = TRAINING_PAGE + '#session=' + encodeURIComponent(token);
      message = 'Your staff access was verified. Continue to the Training Tracker.';
    } else {
      message = 'Use an authorized organizer or program Google account. This deployment must be able to read your signed-in email.';
    }
  }
  return HtmlService.createHtmlOutput('<p>' + message + '</p><p><a target="_top" rel="noreferrer" href="' +
    destination + '">Continue to Training Tracker</a></p>').setTitle('PHD Training Tracker access');
}

function doPost(event) {
  let reply;
  try {
    const body = event?.postData?.contents;
    if (typeof body !== 'string' || body.length > 16000) throw new Error('Invalid request.');
    const {action, args, session} = JSON.parse(body);
    if (!Array.isArray(args)) throw new Error('Invalid request.');
    let data;
    switch (action) {
      case 'workspace': data = workspace(session); break;
      case 'training': data = invitedTraining_(args[0]); break;
      case 'createInvitation': data = createInvitation_(args[0], session); break;
      case 'identify': data = identify(args[0], args[1], args[2]); break;
      case 'submit': data = submit(args[0], args[1], args[2], args[3]); break;
      case 'createTraining': data = createTraining(args[0], session); break;
      case 'review': data = review(args[0], args[1], args[2], session); break;
      case 'logout':
        if (validToken_(session)) CacheService.getScriptCache().remove(SESSION_KEY + session);
        data = true;
        break;
      default: throw new Error('Invalid request.');
    }
    reply = {ok:true, data};
  } catch (error) {
    const messages = [
      'Invalid request.', 'Sign in again to view staff records.', 'Organizer access required.',
      'Training Tracker has not been initialized.', 'Training link was not found.',
      'This invitation has expired or been replaced. Ask the organizer for a new link.',
      'Enter a valid Staff or Volunteer ID.', 'Participant ID does not match the selected category.', 'Confirm your details before submitting.',
      'Check the required fields, dates and target.', 'Verify the registration before recording attendance.',
      'Form number was not found.'
    ];
    reply = {ok:false, error:messages.includes(error.message) ? error.message : 'Training Tracker could not complete the request.'};
  }
  return ContentService.createTextOutput(JSON.stringify(reply)).setMimeType(ContentService.MimeType.JSON);
}

function validToken_(token) {
  return typeof token === 'string' && /^(?:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}){2}$/i.test(token);
}

function sessionAccess_(token) {
  const email = validToken_(token) && CacheService.getScriptCache().get(SESSION_KEY + token);
  const access = access_(email || '');
  if (token && !access.read) throw new Error('Sign in again to view staff records.');
  return access;
}

function sheet_(name) {
  const sheet = SpreadsheetApp.openById(BOOK).getSheetByName(name);
  if (!sheet) throw new Error('Training Tracker has not been initialized.');
  return sheet;
}

function rows_(name) {
  return sheet_(name).getDataRange().getDisplayValues().slice(1).filter(row => row[0])
    .map(row => Object.fromEntries(HEADERS[name].map((key, i) => [key, row[i]])));
}

function setup_() {
  const book = SpreadsheetApp.openById(BOOK);
  for (const [name, headers] of Object.entries(HEADERS)) {
    const sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    } else if (sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0].join('|') !== headers.join('|')) {
      throw new Error('Unexpected headers in ' + name);
    }
  }
}

function access_(address) {
  const email = address.trim().toLowerCase();
  const p = PropertiesService.getScriptProperties();
  const contains = key => (p.getProperty(key) || '').toLowerCase().split(',').map(item => item.trim()).includes(email);
  const admin = Boolean(email && contains('ORGANIZER_EMAILS'));
  return { admin, read: admin || Boolean(email && contains('PROGRAM_EMAILS')), email };
}

function training_(id) {
  const value = rows_('Trainings').find(row => row.id === id);
  if (!value) throw new Error('Training link was not found.');
  return value;
}

function workspace(session) {
  const access = sessionAccess_(session);
  if (!access.read) return { role: 'participant', trainings: [], records: [] };
  return { role: access.admin ? 'organizer' : 'program', trainings: rows_('Trainings'), records: rows_('Training Register') };
}

function invitationDigest_(token) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
}

function invitation_(token) {
  const invalid = 'This invitation has expired or been replaced. Ask the organizer for a new link.';
  if (!validToken_(token)) throw new Error(invalid);
  const digest = invitationDigest_(token);
  const invite = rows_('Training Invitations').find(row => row.tokenDigest === digest);
  if (!invite || !(Date.parse(invite.expiresAt) > Date.now())) throw new Error(invalid);
  return invite;
}

function invitedTraining_(token) {
  const invite = invitation_(token);
  return { ...training_(invite.trainingId), expiresAt: invite.expiresAt };
}

function createInvitation_(id, session) {
  const access = sessionAccess_(session);
  if (!access.admin) throw new Error('Organizer access required.');
  const event = training_(id);
  return locked_(() => {
    const name = 'Training Invitations';
    const book = SpreadsheetApp.openById(BOOK);
    const sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (!sheet.getLastRow()) {
      sheet.appendRow(HEADERS[name]);
      sheet.setFrozenRows(1);
    }
    const data = sheet.getDataRange().getDisplayValues();
    const existing = data.findIndex((row, i) => i > 0 && row[0] === event.id);
    const token = Utilities.getUuid() + Utilities.getUuid();
    const expiresAt = new Date(Date.now() + INVITATION_MS).toISOString();
    writeRow_(sheet, existing < 0 ? sheet.getLastRow() + 1 : existing + 1,
      [event.id, invitationDigest_(token), expiresAt, access.email]);
    return { token, expiresAt };
  });
}

function identity_(type, id) {
  if (!['Staff','Volunteer'].includes(type) || typeof id !== 'string' || !id.trim() || id.length > 100) {
    throw new Error('Enter a valid Staff or Volunteer ID.');
  }
  const participantId = id.trim().toUpperCase();
  const person = rows_('Directory').find(row => row.id.toUpperCase() === participantId && row.type === type);
  if (!person) throw new Error('Participant ID does not match the selected category.');
  return person;
}

function identify(token, type, id) {
  invitation_(token);
  const {name, role, posting} = identity_(type, id);
  return {name, role, posting};
}

function locked_(action) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return action(); } finally { lock.releaseLock(); }
}

function writeRow_(sheet, row, values) {
  const range = sheet.getRange(row, 1, 1, values.length);
  range.setNumberFormat('@');
  range.setValues([values.map(value => /^[=+\-@]/.test(String(value)) ? "'" + value : String(value))]);
  SpreadsheetApp.flush();
}

function submit(token, type, participantId, confirmed) {
  if (confirmed !== true) throw new Error('Confirm your details before submitting.');
  return locked_(() => {
    const event = invitedTraining_(token);
    const id = event.id;
    const person = identity_(type, participantId);
    const existing = rows_('Training Register').find(row => row.trainingId === id && row.participantId === person.id);
    if (existing) return { form: existing.form, duplicate: true };
    const form = 'TR-' + Utilities.getUuid().toUpperCase();
    const sheet = sheet_('Training Register');
    writeRow_(sheet, sheet.getLastRow() + 1, [form,id,person.id,event.topic,event.project,event.start,event.end,
      person.type,person.name,person.role,person.posting,new Date().toISOString(),'Submitted','Not recorded','','']);
    return { form, duplicate: false };
  });
}

function createTraining(input, session) {
  if (!sessionAccess_(session).admin) throw new Error('Organizer access required.');
  const text = key => String(input[key] || '').trim();
  const [topic,type,project,start,end,mode,venue] = ['topic','type','project','start','end','mode','venue'].map(text);
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  if (![topic,type,project,venue].every(value => value && value.length <= 160) ||
    !['Orientation','Initial Training','Refresher','ToT','Workshop','Other'].includes(type) ||
    !['In-person','Online','Hybrid'].includes(mode) || !validDate(start) || !validDate(end) || end < start ||
    (text('target') && !/^[1-9]\d{0,4}$/.test(text('target')))) throw new Error('Check the required fields, dates and target.');
  return locked_(() => {
    const sheet = sheet_('Trainings');
    const id = Utilities.getUuid();
    writeRow_(sheet, sheet.getLastRow() + 1, [id,topic,type,project,start,end,mode,venue,text('target')]);
    return id;
  });
}

function review(form, verification, attendance, session) {
  const access = sessionAccess_(session);
  if (!access.admin) throw new Error('Organizer access required.');
  if (!['Submitted','Verified','Needs correction'].includes(verification) ||
      !['Not recorded','Present','Partial','Absent'].includes(attendance) ||
      (attendance !== 'Not recorded' && verification !== 'Verified')) throw new Error('Verify the registration before recording attendance.');
  return locked_(() => {
    const sheet = sheet_('Training Register');
    const data = sheet.getDataRange().getDisplayValues();
    const n = data.findIndex((row, i) => i > 0 && row[0] === form);
    if (n < 1) throw new Error('Form number was not found.');
    const previous = data[n];
    if (previous[12] === verification && previous[13] === attendance) return true;
    const time = new Date().toISOString();
    const log = sheet_('Review History');
    writeRow_(log, log.getLastRow() + 1, [form,time,access.email,previous[12],verification,previous[13],attendance]);
    sheet.getRange(n+1, 13, 1, 4).setValues([[verification,attendance,access.email,time]]);
    SpreadsheetApp.flush();
    return true;
  });
}
