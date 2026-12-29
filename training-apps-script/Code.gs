const formFieldTypes = {
  text:'Short text', paragraph:'Long text', email:'Email', phone:'Phone', number:'Number / scale',
  date:'Date', time:'Time', staffName:'Staff name (directory search)',
  staffDesignation:'Staff designation (directory search)', select:'Searchable dropdown', radio:'Single choice',
  multiple:'Multiple choices', checkbox:'Checkbox / consent', section:'Section heading'
};
const formChoiceTypes = ['select','radio','multiple'];
const formSetupError = 'Check the form title, questions, options and rules.';
const formAnswerError = 'Check the required answers and their formats.';

function normalizeFormDefinition(input) {
  const text = (value, limit, required = false) => {
    const result = typeof value === 'string' ? value.trim() : '';
    if (result.length > limit || (required && !result)) throw new Error(formSetupError);
    return result;
  };
  if (!Array.isArray(input?.fields) || input.fields.length < 1 || input.fields.length > 40) throw new Error(formSetupError);
  const seen = new Map();
  const fields = input.fields.map(raw => {
    const id = text(raw?.id, 40, true), type = raw?.type;
    if (!/^q[0-9]+$/.test(id) || seen.has(id) || !Object.prototype.hasOwnProperty.call(formFieldTypes,type)) throw new Error(formSetupError);
    const field = {id,type,label:text(raw.label,120,true),help:text(raw.help,500),required:raw.required===true};
    if (formChoiceTypes.includes(type)) {
      if (!Array.isArray(raw.options) || !raw.options.length || raw.options.length > 100) throw new Error(formSetupError);
      field.options = raw.options.map(option=>text(option,120,true));
      if (new Set(field.options).size !== field.options.length) throw new Error(formSetupError);
    }
    if (type === 'number') {
      for (const key of ['min','max']) {
        if (raw[key] === '' || raw[key] == null) continue;
        const bound = Number(raw[key]);
        if (!Number.isFinite(bound)) throw new Error(formSetupError);
        field[key] = bound;
      }
      if (field.min > field.max) throw new Error(formSetupError);
    }
    if (['text','paragraph'].includes(type)) field.writing = raw.writing === true;
    if (raw.rule?.source) {
      const source = seen.get(raw.rule.source), value = text(raw.rule.value,120,true);
      if (!source || !(source.type === 'checkbox' ? ['Yes','No'] : source.options)?.includes(value)) throw new Error(formSetupError);
      field.rule = {source:source.id,value,operator:raw.rule.operator==='isNot'?'isNot':'is'};
    }
    seen.set(id,field);
    return field;
  });
  if (!fields.some(field=>field.type!=='section')) throw new Error(formSetupError);
  return {title:text(input.title,120,true),description:text(input.description,1000),fields};
}

function formFieldVisible(field, answers) {
  if (!field.rule) return true;
  if (!Object.prototype.hasOwnProperty.call(answers,field.rule.source)) return false;
  const answer = answers[field.rule.source];
  if (answer === '' || (Array.isArray(answer) && !answer.length)) return false;
  const matches = Array.isArray(answer) ? answer.includes(field.rule.value) : answer === field.rule.value;
  return field.rule.operator === 'isNot' ? !matches : matches;
}

function validateFormAnswers(definition, input) {
  const answers = Object.create(null);
  for (const field of definition.fields) {
    if (field.type === 'section' || !formFieldVisible(field,answers)) continue;
    let value = Object.prototype.hasOwnProperty.call(input || {},field.id) ? input[field.id] : '';
    if (field.type === 'multiple') {
      if (value === '') value = [];
      if (!Array.isArray(value) || value.some(option=>!field.options.includes(option))) throw new Error(formAnswerError);
      value = [...new Set(value)];
      if (field.required && !value.length) throw new Error(formAnswerError);
    } else {
      if (typeof value !== 'string') throw new Error(formAnswerError);
      value = value.trim();
      const limit = field.type === 'paragraph' ? 4000 : field.type === 'text' ? 500 : 254;
      if (value.length > limit || (field.required && (!value || (field.type === 'checkbox' && value !== 'Yes')))) throw new Error(formAnswerError);
      if (value && (
        (field.options && !field.options.includes(value)) ||
        (field.type === 'checkbox' && !['Yes','No'].includes(value)) ||
        (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
        (field.type === 'phone' && !/^\+?[\d() .-]{6,30}$/.test(value)) ||
        (field.type === 'number' && (!Number.isFinite(Number(value)) || Number(value)<field.min || Number(value)>field.max)) ||
        (field.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value)) ||
        (field.type === 'time' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value))
      )) throw new Error(formAnswerError);
    }
    answers[field.id] = value;
  }
  return answers;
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

const BOOK = '1SA_lPo7cq0FkZ3sYnlmUGydZ2C1kCBOn3rerGjuPZ5w';
const HEADERS = {
  Trainings: ['id','topic','type','project','start','end','mode','venue','target','invitationAmount','invitationUnit'],
  Directory: ['id','type','name','role','posting'],
  'Training Invitations': ['trainingId','tokenDigest','expiresAt','createdBy'],
  'Training Register': ['form','trainingId','participantId','topic','project','start','end','type','name','role','posting','submitted','verification','attendance','reviewer','reviewed','camp','email','phone','majorTopics','hostOrganization','materials','gender'],
  Attachments: ['form','trainingId','name','fileId','bytes','folderId','Open File'],
  'Review History': ['form','time','reviewer','verificationBefore','verificationAfter','attendanceBefore','attendanceAfter']
};

const TRAINING_PAGE = 'https://tech4phd.github.io/dataverse/training-tracker/';
const TRAINING_CAMPS = ['Camp 21','Camp 4','Camp 5','Camp 12'];
const TRAINING_MATERIALS_FOLDER = '1rkC--aMaG9Vrd5-uPakKmjXhIG1ViBdn';
const MAX_MATERIAL_BYTES = 8 * 1024 * 1024;
const MATERIAL_TYPES = {
  pdf:'application/pdf', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg'
};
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

function doGet(event) {
  const destination = TRAINING_PAGE + (event?.parameter?.invite ? '#invite=' + encodeURIComponent(event.parameter.invite) : '');
  return HtmlService.createHtmlOutput('<p><a target="_top" rel="noreferrer" href="' +
    destination + '">Open Training Tracker</a></p>').setTitle('PHD Training Tracker');
}

function doPost(event) {
  let reply;
  try {
    const body = event?.postData?.contents;
    if (typeof body !== 'string' || body.length > 11200000) throw new Error('Invalid request.');
    const {action, args, gateway} = JSON.parse(body);
    if (!Array.isArray(args)) throw new Error('Invalid request.');
    if (action !== 'submit' && body.length > (['dataverseGateway','submitCustomForm'].includes(action) ? 240000 : 16000)) throw new Error('Invalid request.');
    let data;
    switch (action) {
      case 'dataverseGateway': data = dataverseGateway_(gateway, args[0], args[1]); break;
      case 'customForm': {
        const row=invitedCustomForm_(args[0]);
        data={definition:JSON.parse(row[1]),expiresAt:row[5]};
        break;
      }
      case 'suggestCustomStaff': data=suggestCustomStaff_(args[0],args[1],args[2]); break;
      case 'submitCustomForm': data=submitCustomForm_(args[0],args[1],args[2]); break;
      case 'training': data = invitedTraining_(args[0]); break;
      case 'suggestParticipants': data = suggestParticipants_(args[0], args[1], args[2], args[3]); break;
      case 'identify': data = identify(args[0], args[1], args[2]); break;
      case 'submit': data = submit(args[0], args[1], args[2], args[3]); break;
      default: throw new Error('Invalid request.');
    }
    reply = {ok:true, data};
  } catch (error) {
    const messages = [...sheetConnectorErrors,
      'Invalid request.', 'Enter a valid date range.', formSetupError, formAnswerError, formDestinationError, formExpiredError, formStorageError, formEditConflictError, formResponseConflictError, formQuestionIdError, 'Training integration is not configured in Training Tracker.', 'Organizer access required.',
      'Training Tracker has not been initialized.', 'Training link was not found.',
      'This invitation has expired or been replaced. Ask the organizer for a new link.',
      'Enter a valid Staff or Volunteer ID.', 'Participant ID does not match the selected category.', 'Confirm your details before submitting.',
      'Check the required fields, dates and target.', INVITATION_DURATION_ERROR, 'Verify the registration before recording attendance.',
      'Form number was not found.', 'Enter a name, designation and listed camp.',
      'Enter a valid email or phone number.', 'Use a valid email address and phone number.', 'Select Male, Female or GDP.',
      'Training topics and organizer must be 500 characters or fewer.',
      'Upload up to four PDF, Office or image files, totaling at most 8 MB.',
      'Training Register headers need review.', 'Attachments headers need review.', 'The training materials folder is unavailable. Ask the organizer to check Drive access.'
    ];
    reply = {ok:false, error:messages.includes(error.message) ? error.message : 'Training Tracker could not complete the request.'};
  }
  return ContentService.createTextOutput(JSON.stringify(reply)).setMimeType(ContentService.MimeType.JSON);
}

function validToken_(token) {
  return typeof token === 'string' && /^(?:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}){2}$/i.test(token);
}

function dataverseGateway_(gateway, action, args) {
  const secret = PropertiesService.getScriptProperties().getProperty('TRAINING_GATEWAY_SECRET');
  if (!/^[a-f0-9]{64}$/.test(secret || '')) throw new Error('Training integration is not configured in Training Tracker.');
  if (typeof gateway?.secret !== 'string' || !/^[a-f0-9]{64}$/.test(gateway.secret) ||
      typeof gateway.userId !== 'string' || !/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(gateway.userId) ||
      !Array.isArray(args)) throw new Error('Organizer access required.');
  let difference = 0;
  for (let i = 0; i < secret.length; i++) difference |= secret.charCodeAt(i) ^ gateway.secret.charCodeAt(i);
  if (difference) throw new Error('Organizer access required.');
  switch (action) {
    case 'workspace': return { role: 'organizer', configurableInvitationExpiry: true, trainings: rows_('Trainings'), records: rows_('Training Register') };
    case 'trainingSheetConnector': return trainingSheetConnector_(args[0]);
    case 'createInvitation': return createInvitation_(args[0], gateway.userId, args[1]);
    case 'listCustomForms': return customForms_().map(row=>({id:row[0],title:JSON.parse(row[1]).title,expiresAt:row[5]}));
    case 'publishCustomForm': return publishCustomForm_(args[0],gateway.userId);
    case 'getCustomFormEditor': return getCustomFormEditor_(args[0]);
    case 'updateCustomForm': return updateCustomForm_(args[0],args[1],args[2]);
    case 'customFormDashboard': return customFormDashboard_(args[0],args[1]);
    case 'renewCustomForm': return renewCustomForm_(args[0],args[1],args[2]);
    case 'createTraining': return createTraining_(args[0]);
    case 'review': return review_(args[0], args[1], args[2], gateway.userId);
    default: throw new Error('Invalid request.');
  }
}

function sheet_(name) {
  const id=name==='Training Register'?trainingResponseWorkbookId_():BOOK;
  const sheet = connectorOpen_(id).getSheetByName(name);
  if (!sheet) throw new Error('Training Tracker has not been initialized.');
  return sheet;
}

function rows_(name) {
  return sheet_(name).getDataRange().getDisplayValues().slice(1).filter(row => row[0])
    .map(row => Object.fromEntries(HEADERS[name].map((key, i) => [key, row[i]])));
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

function setup_() {
  const book = SpreadsheetApp.openById(BOOK);
  for (const [name, headers] of Object.entries(HEADERS)) {
    ensureHeaders_(book.getSheetByName(name) || book.insertSheet(name), headers);
  }
}

// Import a private Staff List tab with the workbook's original headers.
function importTrainingStaff_() {
  return locked_(() => {
    const book = SpreadsheetApp.openById(BOOK);
    const source = book.getSheetByName('Staff List');
    if (!source) throw new Error('Add the workbook tab as Staff List in the training spreadsheet.');
    const [headers, ...data] = source.getDataRange().getDisplayValues();
    const columns = ['Name','Designation','Posting Location'].map(name => headers.indexOf(name));
    if (columns.includes(-1)) throw new Error('Staff List headers must include Name, Designation and Posting Location.');
    const directory = sheet_('Directory');
    const key = (name, role, posting) => [name,role,posting].map(normalize_).join('|');
    const existing = new Set(rows_('Directory').filter(row => row.type === 'Staff').map(row => key(row.name,row.role,row.posting)));
    let count = 0;
    for (const row of data) {
      const [name,role,posting] = columns.map(index => row[index].trim());
      if (!name || !role || existing.has(key(name,role,posting))) continue;
      writeRow_(directory, directory.getLastRow() + 1, [Utilities.getUuid(),'Staff',name,role,posting], false);
      existing.add(key(name,role,posting));
      count++;
    }
    SpreadsheetApp.flush();
    console.log('Staff directory rows added: ' + count);
  });
}

function normalize_(value) {
  return String(value || '').trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}

function githubTrainingCatalog_(kind) {
  const file = {staff:'staff-names.json', designations:'designations.json'}[kind];
  const token = PropertiesService.getScriptProperties().getProperty('TRAINING_DIRECTORY_GITHUB_TOKEN');
  if (!file || !token) return null;
  const cache = CacheService.getScriptCache();
  const key = 'training-directory-github-v1:' + kind;
  try {
    const cached = cache.get(key);
    if (cached) return JSON.parse(cached);
    const url = 'https://api.github.com/repos/Tech4phd/training-staff-directory/contents/' + file + '?ref=main';
    const response = UrlFetchApp.fetch(url, {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github.raw+json',
        'X-GitHub-Api-Version': '2022-11-28' },
      muteHttpExceptions: true, followRedirects: false
    });
    if (response.getResponseCode() !== 200) {
      console.warn('Training directory GitHub request returned HTTP ' + response.getResponseCode());
      return null;
    }
    const raw = response.getContentText();
    if (raw.length > 80000) return null;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    const data = kind === 'staff'
      ? list.filter(row => typeof row?.name === 'string' && row.name.trim() && typeof row.designation === 'string')
        .map(row => ({name:row.name.trim(),role:row.designation.trim(),posting:typeof row.posting === 'string' ? row.posting.trim() : '',source:'github'}))
      : Array.from(new Map(list.filter(role => typeof role === 'string' && normalize_(role))
        .map(role => [normalize_(role),role.trim()])).values());
    if (!data.length) return null;
    cache.put(key, JSON.stringify(data), 300);
    return data;
  } catch {
    console.warn('Training directory GitHub catalog could not be read.');
    return null;
  }
}

function checkTrainingGitHubCatalog_() {
  for (const kind of ['staff','designations']) {
    CacheService.getScriptCache().remove('training-directory-github-v1:' + kind);
    const rows = githubTrainingCatalog_(kind);
    console.log(kind + ': ' + (rows ? rows.length + ' records loaded' : 'unavailable'));
  }
}

function suggestParticipants_(token, type, field, query) {
  invitation_(token);
  return directoryMatches_(type,field,query);
}

function directoryMatches_(type,field,query) {
  if (!['Staff','Volunteer'].includes(type) || !['name','role'].includes(field) ||
      typeof query !== 'string' || query.length > 100) return [];
  const terms = normalize_(query).split(' ').filter(Boolean);
  if (normalize_(query).length < 2) return [];
  const matchesText = value => terms.every(term => normalize_(value).includes(term));
  if (field === 'name' && type === 'Staff') {
    const github = githubTrainingCatalog_('staff');
    if (github) {
      const matches = github.filter(row => matchesText(row.name)).slice(0,8);
      if (matches.length) return matches;
    }
  }
  if (field === 'role') {
    const roles = githubTrainingCatalog_('designations');
    if (roles) return roles.filter(matchesText).slice(0,8);
  }
  const matches = rows_('Directory').filter(row => (field === 'role' || row.type === type) &&
    terms.every(term => normalize_(row[field]).includes(term)));
  if (field === 'role') {
    const unique = new Map();
    for (const {role} of matches) {
      const key = normalize_(role);
      if (key && !unique.has(key)) unique.set(key, role.trim());
    }
    return Array.from(unique.values()).sort((a, b) => a.localeCompare(b)).slice(0, 8);
  }
  return matches.slice(0,8).map(({id,name,role,posting}) => ({id,name,role,posting}));
}

function training_(id) {
  const value = rows_('Trainings').find(row => row.id === id);
  if (!value) throw new Error('Training link was not found.');
  return value;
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
  const event = training_(invite.trainingId);
  const designations = githubTrainingCatalog_('designations');
  return { ...event, expiresAt: invite.expiresAt, ...(designations ? {designations} : {}) };
}

function createInvitation_(id, userId, duration) {
  const event = training_(id);
  const amount = duration === undefined ? event.invitationAmount || '2' : duration?.amount;
  const unit = duration === undefined ? event.invitationUnit || 'hours' : duration?.unit;
  return locked_(() => {
    const expiresAt = invitationExpiry_(amount, unit);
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
    writeRow_(sheet, existing < 0 ? sheet.getLastRow() + 1 : existing + 1,
      [event.id, invitationDigest_(token), expiresAt, userId]);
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

function writeRow_(sheet, row, values, flush = true) {
  const range = sheet.getRange(row, 1, 1, values.length);
  range.setNumberFormat('@');
  range.setValues([values.map(value => /^[=+\-@]/.test(String(value)) ? "'" + value : String(value))]);
  if (flush) SpreadsheetApp.flush();
}

function submit(token, type, details, confirmed) {
  if (confirmed !== true) throw new Error('Confirm your details before submitting.');
  return locked_(() => {
    const event = training_(invitation_(token).trainingId);
    const legacy = typeof details === 'string';
    const input = legacy ? { directoryId: details } : details || {};
    let directory = input.directoryId ? identity_(type, input.directoryId) : null;
    if (!directory && type === 'Staff' && input.rosterSource === 'github' && typeof input.name === 'string' &&
        typeof input.rosterDesignation === 'string' && typeof input.rosterPosting === 'string') {
      const matches = rows_('Directory').filter(row => row.type === type &&
        normalize_(row.name) === normalize_(input.name) &&
        normalize_(row.role) === normalize_(input.rosterDesignation) &&
        normalize_(row.posting) === normalize_(input.rosterPosting));
      if (matches.length === 1) directory = matches[0];
    }
    const text = field => typeof input[field] === 'string' ? input[field].trim() : '';
    const name = directory?.name || text('name');
    const role = legacy ? directory.role : text('role');
    const camp = text('camp');
    const email = text('email').toLowerCase();
    let phone = text('phone').replace(/[+\s().-]/g, '');
    if (/^8801\d{9}$/.test(phone)) phone = '0' + phone.slice(3);
    const topics = text('majorTopics');
    const host = text('hostOrganization');
    const gender = text('gender');
    if (gender && !['Male','Female','GDP'].includes(gender)) throw new Error('Select Male, Female or GDP.');
    if (!legacy) {
      if (!['Staff','Volunteer'].includes(type) || !name || name.length > 160 || !role || role.length > 160 ||
          !TRAINING_CAMPS.includes(camp)) throw new Error('Enter a name, designation and listed camp.');
      if (!email && !phone) throw new Error('Enter a valid email or phone number.');
      if ((email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) ||
          (text('phone') && !/^\d{7,15}$/.test(phone))) throw new Error('Use a valid email address and phone number.');
      if (topics.length > 500 || host.length > 500) throw new Error('Training topics and organizer must be 500 characters or fewer.');
    }
    const records = rows_('Training Register');
    const match = records.find(row => row.type === type && normalize_(row.name) === normalize_(name) &&
      ((email && row.email === email) || (phone && row.phone === phone)));
    const participantId = match?.participantId || directory?.id || Utilities.getUuid();
    const existing = records.find(row => row.trainingId === event.id &&
      (row.participantId === participantId || (directory && row.participantId === directory.id)));
    if (existing) return { form: existing.form, duplicate: true };
    const sheet = sheet_('Training Register');
    ensureHeaders_(sheet, HEADERS['Training Register']);
    const form = 'TR-' + Utilities.getUuid().toUpperCase();
    const files = materialBlobs_(input.materials);
    const submitted = new Date();
    let folder;
    let indexRange;
    const saved = [];
    try {
      if (files.length) {
        const month = Utilities.formatDate(submitted, 'Asia/Dhaka', 'yyyy-MM');
        try {
          const archive = DriveApp.getFolderById(TRAINING_MATERIALS_FOLDER);
          const months = archive.getFoldersByName(month);
          const monthFolder = months.hasNext() ? months.next() : archive.createFolder(month);
          folder = monthFolder.createFolder(form);
          for (const blob of files) saved.push(folder.createFile(blob));
        } catch {
          throw new Error('The training materials folder is unavailable. Ask the organizer to check Drive access.');
        }
        const book = SpreadsheetApp.openById(BOOK);
        const index = book.getSheetByName('Attachments') || book.insertSheet('Attachments');
        ensureHeaders_(index, HEADERS.Attachments);
        const start = index.getLastRow() + 1;
        const columns = HEADERS.Attachments.length;
        indexRange = index.getRange(start, 1, saved.length, columns);
        const values = saved.map(file => [form,event.id,"'" + file.getName(),file.getId(),file.getSize(),folder.getId(),'']);
        indexRange.setValues(values);
        const links = saved.map(file => [SpreadsheetApp.newRichTextValue()
          .setText(file.getName()).setLinkUrl(file.getUrl()).build()]);
        index.getRange(start, columns, saved.length, 1).setRichTextValues(links);
      }
      writeRow_(sheet, sheet.getLastRow() + 1, [form,event.id,participantId,event.topic,event.project,event.start,event.end,
        type,name,role,directory?.posting || camp,submitted.toISOString(),'Submitted','Not recorded','','',
        camp,email,phone,topics,host,JSON.stringify(saved.map(file => ({name:file.getName(),id:file.getId()}))),gender]);
      return { form, duplicate: false };
    } catch (error) {
      // A Sheet write may have committed before an error was returned.
      let committed = true;
      try { committed = rows_('Training Register').some(row => row.form === form); } catch {}
      if (!committed) {
        if (indexRange) try { indexRange.clearContent(); } catch { console.error('Attachment index cleanup failed.'); }
        if (folder) try { folder.setTrashed(true); } catch { console.error('Training material folder cleanup failed.'); }
      }
      throw error;
    }
  });
}

function materialBlobs_(files) {
  if (files === undefined) return [];
  const invalid = 'Upload up to four PDF, Office or image files, totaling at most 8 MB.';
  if (!Array.isArray(files) || files.length > 4) throw new Error(invalid);
  let total = 0;
  return files.map(file => {
    const name = typeof file?.name === 'string' ? file.name.trim() : '';
    const type = MATERIAL_TYPES[name.split('.').pop().toLowerCase()];
    if (!type || !name || name.length > 140 || /[\/\\\u0000-\u001f]/.test(name) ||
        typeof file.data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(file.data)) throw new Error(invalid);
    const bytes = Utilities.base64Decode(file.data);
    total += bytes.length;
    if (!bytes.length || total > MAX_MATERIAL_BYTES) throw new Error(invalid);
    return Utilities.newBlob(bytes, type, name);
  });
}

function createTraining_(input) {
  const text = key => String(input[key] || '').trim();
  const [topic,type,project,start,end,mode,venue] = ['topic','type','project','start','end','mode','venue'].map(text);
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  if (![topic,type,project,venue].every(value => value && value.length <= 160) ||
    !['Orientation','Initial Training','Refresher','ToT','Workshop','Other'].includes(type) ||
    !['In-person','Online','Hybrid'].includes(mode) || !validDate(start) || !validDate(end) || end < start ||
    (text('target') && !/^[1-9]\d{0,4}$/.test(text('target')))) throw new Error('Check the required fields, dates and target.');
  const amount = input.invitationAmount === undefined ? '2' : text('invitationAmount');
  const unit = input.invitationUnit === undefined ? 'hours' : text('invitationUnit');
  invitationExpiry_(amount, unit);
  return locked_(() => {
    const sheet = sheet_('Trainings');
    ensureHeaders_(sheet, HEADERS.Trainings);
    const id = Utilities.getUuid();
    writeRow_(sheet, sheet.getLastRow() + 1, [id,topic,type,project,start,end,mode,venue,text('target'),amount,unit]);
    return id;
  });
}

function review_(form, verification, attendance, userId) {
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
    writeRow_(log, log.getLastRow() + 1, [form,time,userId,previous[12],verification,previous[13],attendance]);
    sheet.getRange(n+1, 13, 1, 4).setValues([[verification,attendance,userId,time]]);
    SpreadsheetApp.flush();
    return true;
  });
}

const CUSTOM_FORMS_SHEET = 'Custom Forms';
const CUSTOM_FORMS_HEADERS = ['id','definition','spreadsheetId','sheetId','tokenDigest','expiresAt','createdBy','lastEditRequest'];
const formDestinationError = 'Use a different editable Google spreadsheet and a new response tab name.';
const formExpiredError = 'This form link has expired or been replaced. Ask the organizer for a new link.';
const formStorageError = 'The response sheet is unavailable or its headers have changed. Contact the organizer.';

function customFormsSheet_() {
  return SpreadsheetApp.openById(BOOK).getSheetByName(CUSTOM_FORMS_SHEET);
}

function customForms_() {
  const sheet = customFormsSheet_();
  return sheet ? sheet.getDataRange().getDisplayValues().slice(1).filter(row=>row[0]) : [];
}

function customFormHeaders_(definition) {
  return ['Response ID','Submitted at',...definition.fields.filter(field=>field.type!=='section')
    .map(field=>field.id+' · '+field.label)];
}

function customFormLink_(amount,unit) {
  const expiresAt = invitationExpiry_(amount,unit);
  const token = Utilities.getUuid()+Utilities.getUuid();
  return {token,expiresAt};
}

function publishCustomForm_(input,userId) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  const spreadsheetId = input.spreadsheetId;
  const tab = typeof input.tab === 'string' ? input.tab.trim() : '';
  if (typeof spreadsheetId !== 'string' || !/^[\w-]{20,100}$/.test(spreadsheetId) ||
      spreadsheetId === BOOK || !tab || tab.length>100 || /[:\\/?*\[\]]/.test(tab)) throw new Error(formDestinationError);
  return locked_(()=>{
    const invite = customFormLink_(input.amount,input.unit);
    let book;
    try { book=SpreadsheetApp.openById(spreadsheetId); } catch { throw new Error(formDestinationError); }
    if (book.getSheetByName(tab)) throw new Error(formDestinationError);
    const catalog = customFormsSheet_() || SpreadsheetApp.openById(BOOK).insertSheet(CUSTOM_FORMS_SHEET);
    ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
    const headers = customFormHeaders_(definition);
    let sheet;
    try {
      sheet = book.insertSheet(tab);
      if (sheet.getMaxColumns()<headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(),headers.length-sheet.getMaxColumns());
      writeRow_(sheet,1,headers,false);
      sheet.setFrozenRows(1);
    } catch { throw new Error(formDestinationError); }
    const id=Utilities.getUuid();
    writeRow_(catalog,catalog.getLastRow()+1,[id,serialized,spreadsheetId,sheet.getSheetId(),
      invitationDigest_(invite.token),invite.expiresAt,userId]);
    return {id,...invite};
  });
}

function renewCustomForm_(id,amount,unit) {
  return locked_(()=>{
    const sheet=customFormsSheet_();
    const index=sheet?.getDataRange().getDisplayValues().findIndex((row,i)=>i>0&&row[0]===id);
    if (!(index>0)) throw new Error(formExpiredError);
    const invite=customFormLink_(amount,unit);
    sheet.getRange(index+1,5,1,2).setNumberFormat('@').setValues([[invitationDigest_(invite.token),invite.expiresAt]]);
    SpreadsheetApp.flush();
    return invite;
  });
}

function invitedCustomForm_(token) {
  if (!validToken_(token)) throw new Error(formExpiredError);
  const digest=invitationDigest_(token);
  const row=customForms_().find(item=>item[4]===digest);
  if (!row || !(Date.parse(row[5])>Date.now())) throw new Error(formExpiredError);
  return row;
}

function submitCustomForm_(token,requestId,input) {
  if (typeof requestId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId)) throw new Error('Invalid request.');
  return locked_(()=>{
    const row=invitedCustomForm_(token);
    const definition=JSON.parse(row[1]);
    const answers=validateFormAnswers(definition,input);
    const {sheet, ids} = customResponseSheet_(row, definition);
    const id='FR-'+requestId.toUpperCase();
    const lastRow=sheet.getLastRow();
    if (lastRow>1 && sheet.getRange(2,1,lastRow-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return {id};
    const values=ids.map(fieldId=>{
      const value=answers[fieldId];
      return Array.isArray(value) ? (value.length ? JSON.stringify(value) : '') : value || '';
    });
    if(lastRow>=sheet.getMaxRows())sheet.insertRowsAfter(lastRow,1);
    writeRow_(sheet,lastRow+1,[id,new Date().toISOString(),...values]);
    return {id};
  });
}

const formEditConflictError = 'This form changed while you were editing. Open it again before saving.';
const formQuestionIdError = 'A retired question ID cannot be reused. Add the question as a new item.';

function customFormEntry_(id) {
  const catalog = customFormsSheet_();
  const rows = catalog?.getDataRange().getDisplayValues() || [];
  const index = rows.findIndex((row, i) => i > 0 && row[0] === id);
  if (index < 1) throw new Error(formExpiredError);
  return { catalog, index, row: rows[index] };
}

function customResponseSheet_(row, definition) {
  try {
    const sheet = SpreadsheetApp.openById(row[2]).getSheets().find(item => item.getSheetId() === Number(row[3]));
    if (!sheet || sheet.getLastColumn() < 2) throw new Error();
    const [idHeader, dateHeader, ...headers] = sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
    const ids = headers.map(header => /^([a-z][a-z0-9_-]{0,39}) · /.exec(header)?.[1]);
    if (idHeader !== 'Response ID' || dateHeader !== 'Submitted at' || ids.some(id => !id) ||
        new Set(ids).size !== ids.length || definition.fields.some(field => field.type !== 'section' && !ids.includes(field.id))) {
      throw new Error();
    }
    return {sheet, ids, headers};
  } catch {
    throw new Error(formStorageError);
  }
}

function customFormRevision_(row, tab) {
  return invitationDigest_(JSON.stringify([...row.slice(1,4),row[5],tab]));
}

function getCustomFormEditor_(id) {
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {ids,sheet} = customResponseSheet_(row, definition);
  return {definition,reservedIds:ids,revision:customFormRevision_(row,sheet.getName()),
    spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+row[2]+'/edit', tab:sheet.getName(),expiresAt:row[5]};
}

function updateCustomForm_(id, revision, input) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  const requestId=input.requestId;
  if(requestId!==undefined&&(typeof requestId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId))) {
    throw new Error('Invalid request.');
  }
  const fingerprint=requestId?invitationDigest_(JSON.stringify([revision,serialized,input.spreadsheet??null,input.tab??null,
    input.changeExpiry===true,input.amount??null,input.unit??null])):'';
  return locked_(() => {
    const {catalog,index,row} = customFormEntry_(id);
    const previous = JSON.parse(row[1]);
    const {sheet,ids} = customResponseSheet_(row,previous);
    if(requestId && row[7]){
      const [savedId,savedFingerprint,moved,savedRevision]=row[7].split('|');
      if(savedId===requestId){
        const currentRevision=customFormRevision_(row,sheet.getName());
        if(fingerprint!==savedFingerprint || savedRevision!==currentRevision)throw new Error(formEditConflictError);
        return {id,revision:currentRevision,moved:moved==='1',expiresAt:row[5],
          spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+row[2]+'/edit',tab:sheet.getName()};
      }
    }
    if (revision !== customFormRevision_(row,sheet.getName())) throw new Error(formEditConflictError);
    const activeIds = new Set(previous.fields.filter(field => field.type !== 'section').map(field => field.id));
    const questions = definition.fields.filter(field => field.type !== 'section');
    if (questions.some(field => ids.includes(field.id) && !activeIds.has(field.id))) throw new Error(formQuestionIdError);
    const additions = questions.filter(field => !ids.includes(field.id)).map(field => field.id + ' · ' + field.label);
    const destinationId=input.spreadsheet===undefined?row[2]:connectorSpreadsheetId_(input.spreadsheet);
    const tab=typeof input.tab==='string'?input.tab.trim():sheet.getName();
    if(destinationId===BOOK||!tab||tab.length>100||/[:\\/?*\[\]]/.test(tab))throw new Error(formDestinationError);
    const appendHeaders=target=>{
      if(!additions.length)return;
      const column=ids.length+3;
      const required=column+additions.length-1;
      if(required>target.getMaxColumns())target.insertColumnsAfter(target.getMaxColumns(),required-target.getMaxColumns());
      target.getRange(1,column,1,additions.length).setNumberFormat('@').setValues([additions]);
    };
    const expiresAt=input.changeExpiry===true?invitationExpiry_(input.amount,input.unit):row[5];
    if(requestId)ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
    const moved=destinationId!==row[2];
    let target=sheet;
    if(moved)target=connectorCopy_(sheet,connectorOpen_(destinationId),tab,appendHeaders);
    else {
      if(tab!==sheet.getName()){
        if(sheet.getParent().getSheetByName(tab))throw new Error(sheetConnectorErrors[2]);
        sheet.setName(tab);
      }
      appendHeaders(sheet);
    }
    const sheetId=String(target.getSheetId());
    const savedRevision=customFormRevision_([id,serialized,destinationId,sheetId,'',expiresAt],target.getName());
    const metadata=[serialized,destinationId,sheetId,row[4],expiresAt,row[6]];
    if(requestId)metadata.push([requestId,fingerprint,moved?'1':'0',savedRevision].join('|'));
    else if(row[7])metadata.push('');
    catalog.getRange(index+1,2,1,metadata.length).setNumberFormat('@').setValues([metadata]);
    SpreadsheetApp.flush();
    return {id,revision:savedRevision,moved,expiresAt,
      spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+destinationId+'/edit',tab:target.getName()};
  });
}

function dashboardAnswers_(value) {
  if (!value || value === '[]') return [];
  if (value.startsWith('[')) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) return [...new Set(parsed)];
    } catch {}
  }
  return [value];
}

const formResponseConflictError = 'This response was changed. Reload the dashboard before editing it again.';

function updateCustomResponse_(formId, edit) {
  return locked_(() => {
    const {row}=customFormEntry_(formId);
    const definition=JSON.parse(row[1]);
    const {sheet,ids}=customResponseSheet_(row,definition);
    const index=ids.indexOf(edit.field);
    const last=sheet.getLastRow();
    if(index<0||typeof edit.responseId!=='string'||!/^FR-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(edit.responseId)||last<2)
      throw new Error(formStorageError);
    const match=sheet.getRange(2,1,last-1,1).createTextFinder(edit.responseId).matchEntireCell(true).findNext();
    if(!match)throw new Error(formStorageError);
    const target=sheet.getRange(match.getRow(),index+3);
    if(target.getDisplayValue()!==edit.original)throw new Error(formResponseConflictError);
    const current=definition.fields.find(field=>field.id===edit.field&&field.type!=='section');
    const field=current?{...current,rule:undefined}:{id:edit.field,type:'paragraph',required:false};
    const value=validateFormAnswers({fields:[field]},{[field.id]:edit.value})[field.id];
    const serialized=Array.isArray(value)?(value.length?JSON.stringify(value):''):value;
    target.setNumberFormat('@').setValue(/^[=+\-@]/.test(serialized)?"'"+serialized:serialized);
    SpreadsheetApp.flush();
    return {value:serialized};
  });
}

function customFormDashboard_(id, query = {}) {
  if(query?.edit&&typeof query.edit==='object')return updateCustomResponse_(id,query.edit);
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {sheet,ids,headers} = customResponseSheet_(row,definition);
  const current = new Map(definition.fields.filter(field => field.type !== 'section').map(field => [field.id,field]));
  const fields = ids.map((fieldId,index) => {
    const field = current.get(fieldId);
    return {id:fieldId, label:field?.label ?? headers[index].slice(fieldId.length+3),
      archived:!field, type:field?.type || 'paragraph', required:field?.required===true, min:field?.min, max:field?.max, options:field?.type === 'checkbox' ? ['Yes','No'] : field?.options || []};
  });
  const last = sheet.getLastRow();
  if (query?.responseId) {
    if (typeof query.responseId !== 'string' || !/^FR-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(query.responseId) || last < 2) {
      throw new Error(formStorageError);
    }
    const match = sheet.getRange(2,1,last-1,1).createTextFinder(query.responseId).matchEntireCell(true).findNext();
    if (!match) throw new Error(formStorageError);
    const values = sheet.getRange(match.getRow(),1,1,fields.length+2).getDisplayValues()[0];
    return {id:values[0], submittedAt:values[1], fields:fields.map((field,index)=>({
      ...field, value:values[index+2]
    }))};
  }
  const pageSize = [20,50,100].includes(query?.pageSize) ? query.pageSize : 20;
  const page = Number.isSafeInteger(query?.page) && query.page>0 ? query.page : 1;
  const term = typeof query?.search === 'string' ? query.search.trim().toLowerCase().slice(0,200) : '';
  const filterIndex = fields.findIndex(field => field.id === query?.field);
  const answer = typeof query?.answer === 'string' ? query.answer.trim().slice(0,200) : '';
  const from = /^\d{4}-\d{2}-\d{2}$/.test(query?.from || '') ? query.from : '';
  const to = /^\d{4}-\d{2}-\d{2}$/.test(query?.to || '') ? query.to : '';
  if (from && to && from > to) throw new Error('Enter a valid date range.');
  const startTime = from ? Date.parse(from+'T00:00:00+06:00') : -Infinity;
  const endTime = to ? Date.parse(to+'T00:00:00+06:00')+86400000 : Infinity;
  const chartId=fields.some(field=>field.id===query?.chartField)?query.chartField:
    (fields.find(field=>field.type==='staffDesignation')||fields.find(field=>field.options.length)||fields[0])?.id;
  const chartCounts=new Map();
  const columnIndex=new Map([['responseId',0],['submittedAt',1],...fields.map((field,i)=>[field.id,i+2])]);
  const columns=Object.entries(query?.columns||{}).filter(([key,filter])=>columnIndex.has(key)&&
    typeof filter?.value==='string'&&filter.value.length<=4000&&filter.value.trim())
    .map(([key,filter])=>({index:columnIndex.get(key),value:filter.value.trim(),exact:filter.exact===true}));
  const facetIndex=query?.exportResponses===true?undefined:columnIndex.get(query?.facet);
  const facets=new Map();
  const summaries = fields.map(field=>({field,answered:0, counts:new Map(),sum:0,n:0,min:Infinity,max:-Infinity}));
  let total=0, matched=0;
  const days=new Map(), records=[], lastPage=[];
  const exporting=query?.exportResponses===true;
  const exportRows=[];
  const exportStart=exporting&&Number.isSafeInteger(query.beforeRow)?
    Math.max(1,Math.min(last,query.beforeRow)):last;
  const exportFloor=exporting?Math.max(2,exportStart-1999):2;
  let nextRow=null, exportSize=0;
  scan: for(let end=exportStart;end>=exportFloor;){
    const first=Math.max(exportFloor,end-399);
    const chunk=sheet.getRange(first,1,end-first+1,fields.length+2).getDisplayValues();
    for(let i=chunk.length-1;i>=0;i--){
      const record=chunk[i];
      if(!/^FR-/i.test(record[0]))continue;
      total++;
      const date=Date.parse(record[1]);
      if((from||to)&&(!Number.isFinite(date)||date<startTime||date>=endTime))continue;
      if(term&&!record.some(value=>value.toLowerCase().includes(term)))continue;
      if(filterIndex>=0&&answer){
        const answers=dashboardAnswers_(record[filterIndex+2]);
        const exact=fields[filterIndex].options.length>0;
        if(!answers.some(value=>exact?value===answer:value.toLowerCase().includes(answer.toLowerCase())))continue;
      }
      const answersAt=index=>index===1&&Number.isFinite(date)?
        [new Date(date+21600000).toISOString().slice(0,10)]:dashboardAnswers_(record[index]);
      if(columns.some(filter=>filter.index!==facetIndex&&!answersAt(filter.index).some(value=>
        filter.exact?value===filter.value:value.toLowerCase().includes(filter.value.toLowerCase()))))continue;
      if(exporting){
        const values=record.slice(2);
        const size=JSON.stringify(values).length;
        if(exportRows.length&&(exportSize+size>300000||exportRows.length>=250)){
          nextRow=first+i;
          break scan;
        }
        exportRows.push(values);
        exportSize+=size;
        continue;
      }
      if(facetIndex!==undefined){
        for(const value of answersAt(facetIndex))facets.set(value,(facets.get(value)||0)+1);
        continue;
      }
      matched++;
      if(Number.isFinite(date)){
        const day=new Date(date+21600000).toISOString().slice(0,10);
        days.set(day,(days.get(day)||0)+1);
      }
      if((matched-1)%pageSize===0)lastPage.length=0;
      const preview={id:record[0],submittedAt:record[1],values:record.slice(2)};
      lastPage.push(preview);
      if(Math.ceil(matched/pageSize)===page)records.push(preview);
      for(const [index,summary] of summaries.entries()){
        const value=record[index+2], {field}=summary;
        if(!value||value==='[]')continue;
        summary.answered++;
        if(field.id===chartId)for(const item of dashboardAnswers_(value))chartCounts.set(item,(chartCounts.get(item)||0)+1);
        if(field.options.length){
          for(const item of dashboardAnswers_(value)){
            const key=field.options.includes(item)?item:null;
            summary.counts.set(key,(summary.counts.get(key)||0)+1);
          }
        }else if(field.type==='number'){
          const number=Number(value);
          if(Number.isFinite(number)){summary.sum+=number;summary.n++;summary.min=Math.min(summary.min,number);summary.max=Math.max(summary.max,number);}
        }
      }
    }
    end=first-1;
  }
  if(exporting)return {headers:fields.map(field=>field.label),rows:exportRows,
    nextRow:nextRow??(exportFloor>2?exportFloor-1:null)};
  if(facetIndex!==undefined)return {categories:[...facets].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
  const pages=Math.max(1,Math.ceil(matched/pageSize));
  const questions=summaries.map(({field,answered,counts,sum,n,min,max})=>({
    id:field.id,label:field.label+(field.archived?' (archived)':''),answered,counts:[...counts].sort((a,b)=>b[1]-a[1]),numeric:n?{min,max,mean:sum/n}:null
  }));
  return {title:definition.title,total,matched,analyzed:matched,page:Math.min(page,pages),pageSize,pages,fields,previewFields:fields,chartId,chartCounts:[...chartCounts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),
    records:page>pages?lastPage:records,days:[...days].sort(([a],[b])=>a.localeCompare(b)),questions};
}

function trainingResponseWorkbookId_() {
  return PropertiesService.getScriptProperties().getProperty('TRAINING_RESPONSE_SPREADSHEET_ID')||BOOK;
}

function trainingSheetConnector_(value) {
  return locked_(()=>{
    const active=trainingResponseWorkbookId_();
    if(value===undefined||value===null)return {spreadsheetId:active};
    const id=connectorSpreadsheetId_(value);
    if(id===active)return {spreadsheetId:id};
    const name='Training Register';
    const source=sheet_(name);
    connectorCopy_(source,connectorOpen_(id),name,sheet=>ensureHeaders_(sheet,HEADERS[name]));
    PropertiesService.getScriptProperties().setProperty('TRAINING_RESPONSE_SPREADSHEET_ID',id);
    return {spreadsheetId:id};
  });
}

function suggestCustomStaff_(token,fieldId,query) {
  const row=invitedCustomForm_(token);
  const field=JSON.parse(row[1]).fields.find(item=>item.id===fieldId);
  if (!['staffName','staffDesignation'].includes(field?.type)) return [];
  if (field.type==='staffDesignation') return directoryMatches_('Staff','role',query);
  return directoryMatches_('Staff','name',query).map(({name,role,posting})=>({name,role,posting}));
}
