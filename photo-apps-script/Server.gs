const PHOTO_COLUMNS = ['id', 'created', 'owner', 'status', 'community', 'camp', 'block', 'subBlock',
  'upazila', 'union', 'village', 'ward', 'title', 'caption', 'story', 'activity', 'captured',
  'permission', 'creditName', 'designation', 'organization', 'department', 'phone', 'email',
  'reviewNote', 'reviewedBy', 'reviewedAt'];
const PHOTO_LOCATION_COLUMN = 'locationName';
const MANAGEMENT_COLUMNS = ['detailsUpdatedAt','detailsUpdatedBy','removedAt','removedBy'];
const DONOR_COLUMNS = ['donorName', 'donorSubmittedDate', 'donorMaterial', 'donorRecordedBy', 'donorRecordedAt'];
const PEOPLE_COLUMNS = ['id', 'participant', 'age'];
const CONSENT_COLUMNS = ['contributorType', 'consentDate', 'consentPhone', 'consentEmail', 'consentAddress', 'preferredName'];
const FILE_COLUMNS = ['id', 'kind', 'name', 'fileId', 'bytes'];
const CAMP_UPAZILAS = {"Ukhiya": ["Camp 10", "Camp 11", "Camp 12", "Camp 13", "Camp 14", "Camp 15", "Camp 16", "Camp 17", "Camp 18", "Camp 19", "Camp 1E", "Camp 1W", "Camp 20", "Camp 20 Extension", "Camp 2E", "Camp 2W", "Camp 3", "Camp 4", "Camp 4 Extension", "Camp 5", "Camp 6", "Camp 7", "Camp 8E", "Camp 8W", "Camp 9", "Kutupalong RC"], "Teknaf": ["Camp 21", "Camp 22", "Camp 24", "Camp 25", "Camp 26", "Camp 27", "Nayapara RC"]};
const UPAZILAS = ['Teknaf', 'Ukhiya'];
const PERMISSIONS = ['Internal only', 'Donor sharing', 'Public sharing'];
const STATUSES = ['Pending review', 'Needs correction', 'Approved'];
const ID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const MB = 1024 * 1024;

const DATAVERSE_SIGN_IN = 'https://tech4phd.github.io/dataverse/';

function photoPage_(session, notice = '') {
  let output;
  if (session) {
    const page = HtmlService.createTemplateFromFile('Index');
    page.initialSession = session;
    page.signInUrl = DATAVERSE_SIGN_IN;
    output = page.evaluate();
  } else {
    output = HtmlService.createHtmlOutput(
      '<main style="max-width:32rem;margin:12vh auto;padding:20px;font:1rem system-ui">' +
      '<h1>PHD SCI Health Project</h1><p>' + notice + '</p><p><a target="_top" href="' +
      DATAVERSE_SIGN_IN + '">Return to Dataverse sign-in</a></p></main>');
  }
  return output.setTitle('PHD SCI Health Project | Photo Archive')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function doGet() {
  return photoPage_(null, 'Sign in through PHD Dataverse to open the photo workspace.');
}

function photoJson_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function photoApi_(body) {
  try {
    if (typeof body !== 'string' || body.length > 18 * MB) throw new Error('The photo request is too large.');
    const { action, args } = JSON.parse(body);
    const routes = new Map([
      ['status', [0, () => ({ service: 'phd-photo-archive', version: 1 })]],
      ['signIn', [2, photoSignIn_]],
      ['exchangeAdminTicket', [1, exchangeAdminTicket_]],
      ['signOut', [1, signOut]],
      ['photoLocationCapabilities', [0, photoLocationCapabilities]],
      ['suggestPhotoLocations', [3, suggestPhotoLocations]],
      ['listPhotos', [3, listPhotos]],
      ['getPhoto', [2, getPhoto]],
      ['photoFile', [3, photoFile]],
      ['submitPhoto', [3, submitPhoto]],
      ['editPhotoDetails', [4, editPhotoDetails]],
      ['removePhoto', [2, removePhoto]],
      ['reviewPhoto', [4, reviewPhoto]],
      ['saveDonorSubmission', [3, saveDonorSubmission]],
      ['exportPhotos', [3, exportPhotos]]
    ]);
    const route = routes.get(action);
    if (!route || !Array.isArray(args) || args.length !== route[0]) throw new Error('Invalid photo request.');
    const data = route[1](...args);
    return photoJson_({ ok: true, data: data ?? null });
  } catch (error) {
    return photoJson_({ ok: false, error: error.message || 'The photo request failed.' });
  }
}

function doPost(event) {
  if (/^text\/plain(?:;|$)/i.test(event?.postData?.type || '')) {
    return photoApi_(event.postData.contents);
  }
  const user = event?.parameter?.username;
  const password = event?.parameter?.password;
  if (typeof user !== 'string' || !/^(?:chw-|photo-admin-)/i.test(user.trim())) {
    return photoPage_(null, 'Sign in through PHD Dataverse.');
  }
  try {
    const session = photoSignIn_(user, password);
    return session ? photoPage_(session) : photoPage_(null, 'Sign-in failed. Check your User ID and password and try again.');
  } catch {
    return photoPage_(null, 'Photo sign-in is temporarily unavailable. Contact the MIS Team of PHD.');
  }
}

function properties_() { return PropertiesService.getScriptProperties(); }

function photoAccount_(user) {
  const raw = properties_().getProperty('PHOTO_USER.' + user);
  const account = raw && JSON.parse(raw);
  return account?.enabled === true && ['chw', 'admin'].includes(account.role) &&
    /^\$2b\$12\$[./A-Za-z0-9]{53}$/.test(account.hash) ? account : null;
}

function photoFingerprint_(user, account) {
  return digest_(user + ':' + account.role + ':' + account.hash + ':' + properties_().getProperty('PHOTO_SESSION_SECRET'));
}

function photoSignIn_(user, password) {
  if (typeof user !== 'string' || typeof password !== 'string' || password.length > 72 || !password) return null;
  user = user.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(user) || bcrypt.truncates(password) || !throttleLogin_(user)) return null;
  const configured = photoAccount_(user);
  const expectedRole = user.startsWith('chw-') ? 'chw' : user.startsWith('photo-admin-') ? 'admin' : '';
  const account = configured?.role === expectedRole ? configured : null;
  if (!bcrypt.compareSync(password, account?.hash || dummyPasswordHash) || !account) return null;
  return mintPhotoSession_(user, account.role, { fingerprint: photoFingerprint_(user, account) }, 1800);
}

function mintPhotoSession_(user, role, proof, seconds) {
  const secret = properties_().getProperty('PHOTO_SESSION_SECRET');
  if (!/^[a-f0-9]{64}$/.test(secret || '')) throw new Error('Photo portal setup is incomplete.');
  const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(
    Utilities.getUuid() + Utilities.getUuid(), secret)).replace(/=+$/, '');
  CacheService.getScriptCache().put('photo:' + digest_(token),
    JSON.stringify({ user, ...proof }), seconds);
  return { token, user, role };
}

function exchangeAdminTicket_(ticket) {
  const secret = properties_().getProperty('PHOTO_ADMIN_BRIDGE_SECRET');
  if (!/^[a-f0-9]{64}$/.test(secret || '')) throw new Error('Photo administration is not configured.');
  if (typeof ticket !== 'string' || !/^[\w-]{32,650}\.[\w-]{43}$/.test(ticket)) throw new Error('Invalid photo access.');
  const [payload, signature] = ticket.split('.');
  const expected = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, secret)).replace(/=+$/, '');
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  if (difference !== 0) throw new Error('Invalid photo access.');
  const padding = '='.repeat((4 - payload.length % 4) % 4);
  const claim = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(payload + padding)).getDataAsString());
  const now = Date.now();
  if (claim.audience !== 'phd-photo-archive' || !/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(claim.user) ||
      !ID.test(claim.nonce) || !Number.isFinite(claim.expires) || claim.expires <= now || claim.expires > now + 45000 ||
      !Number.isFinite(claim.parentExpires) || claim.parentExpires <= now + 1000) throw new Error('Sign in again.');
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache(), key = 'photo-admin-ticket:' + claim.nonce;
    if (cache.get(key)) throw new Error('Sign in again.');
    cache.put(key, 'used', 60);
    const seconds = Math.min(900, Math.floor((claim.parentExpires - now) / 1000));
    return mintPhotoSession_(claim.user, 'admin', { bridge: digest_(secret), bridgeExpires: now + seconds * 1000 }, seconds);
  } finally {
    lock.releaseLock();
  }
}

function signOut(token) {
  if (typeof token === 'string' && /^[\w-]{43}$/.test(token)) CacheService.getScriptCache().remove('photo:' + digest_(token));
}

function photoSession_(token) {
  if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token)) throw new Error('Sign in again.');
  const raw = CacheService.getScriptCache().get('photo:' + digest_(token));
  if (!raw) throw new Error('Sign in again.');
  const { user, fingerprint, bridge, bridgeExpires } = JSON.parse(raw);
  if (bridge) {
    const secret = properties_().getProperty('PHOTO_ADMIN_BRIDGE_SECRET');
    if (!secret || bridge !== digest_(secret) || bridgeExpires <= Date.now()) throw new Error('Sign in again.');
    return { user, admin: true };
  }
  const account = photoAccount_(user);
  if (!account || fingerprint !== photoFingerprint_(user, account)) throw new Error('Sign in again.');
  return { user, admin: account.role === 'admin' };
}

function photoTables_() {
  const book = SpreadsheetApp.openById(properties_().getProperty('PHOTO_SPREADSHEET_ID'));
  return {
    photos: photoTable_(book, 'Photos', PHOTO_COLUMNS),
    people: photoTable_(book, 'Participants', PEOPLE_COLUMNS),
    files: photoTable_(book, 'Attachments', FILE_COLUMNS)
  };
}

function photoTable_(book, name, columns) {
  const sheet = book.getSheetByName(name);
  if (!sheet || JSON.stringify(sheet.getRange(1, 1, 1, columns.length).getDisplayValues()[0]) !== JSON.stringify(columns)) {
    throw new Error('The photo archive needs setup.');
  }
  const extras = name === 'Photos' ? [PHOTO_LOCATION_COLUMN] : name === 'Participants' ? CONSENT_COLUMNS : [];
  if (extras.length && sheet.getMaxColumns() >= columns.length + extras.length) {
    const trailing = sheet.getRange(1, columns.length + 1, 1, extras.length).getDisplayValues()[0];
    if (extras.every((column, index) => trailing[index] === column)) columns = [...columns, ...extras];
  }
  if (name === 'Photos' && columns.includes(PHOTO_LOCATION_COLUMN) &&
      sheet.getMaxColumns() >= columns.length + DONOR_COLUMNS.length) {
    const trailing = sheet.getRange(1, columns.length + 1, 1, DONOR_COLUMNS.length).getDisplayValues()[0];
    if (DONOR_COLUMNS.every((column, index) => trailing[index] === column)) columns = [...columns, ...DONOR_COLUMNS];
  }
  if (name === 'Photos' && columns.includes(DONOR_COLUMNS[0]) &&
      sheet.getMaxColumns() >= columns.length + MANAGEMENT_COLUMNS.length) {
    const trailing = sheet.getRange(1, columns.length + 1, 1, MANAGEMENT_COLUMNS.length).getDisplayValues()[0];
    if (MANAGEMENT_COLUMNS.every((column, index) => trailing[index] === column)) columns = [...columns, ...MANAGEMENT_COLUMNS];
  }
  return { sheet, columns };
}

// Called inside the submission lock, after validating the original headers.
function extendPhotoTable_(table, extras) {
  if (extras.every(column => table.columns.includes(column))) return;
  const { sheet, columns } = table;
  const index = columns.length + 1;
  if (sheet.getLastColumn() >= index) throw new Error('The required columns are unavailable. Contact the MIS Team of PHD.');
  const needed = columns.length + extras.length - sheet.getMaxColumns();
  if (needed > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), needed);
  sheet.getRange(1, index, 1, extras.length).setValues([extras]);
  table.columns = [...columns, ...extras];
}

function photoLocationCapabilities() {
  return { customLocations: true, campHierarchy: true, participantConsentDetails: true, refugeeUpazila: true, donorSubmissions: true, photoManagement: true };
}

function participantConsent_(person) {
  const limits = [10, 10, 30, 254, 500, 120];
  const values = Object.fromEntries(CONSENT_COLUMNS.map((key, index) => [key, photoText_(person, key, limits[index], false)]));
  if (values.contributorType && !['Adult', 'Child'].includes(values.contributorType)) throw new Error('Choose Adult or Child.');
  if (values.consentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.consentEmail)) throw new Error('Check the participant consent email.');
  if (values.consentPhone && !/^\+?[0-9][0-9 ()-]{5,28}$/.test(values.consentPhone)) throw new Error('Check the participant consent phone.');
  if (values.consentDate) {
    const date = new Date(values.consentDate + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.consentDate) || !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== values.consentDate ||
        values.consentDate > Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd')) {
      throw new Error('Check the consent or assent date.');
    }
  }
  return values;
}

function participantDetails_(person) {
  return Object.fromEntries(['participant', 'age', ...CONSENT_COLUMNS].filter(key => person[key] !== undefined)
    .map(key => [key, person[key]]));
}

function photoLocationName_(photo) {
  return photo.locationName || photo.camp || photo.upazila || '';
}

function photoLocationKey_(value) {
  return String(value || '').normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');
}

function suggestPhotoLocations(token, community, query) {
  const session = photoSession_(token);
  if (!['Facility', 'Other'].includes(community) || typeof query !== 'string' || query.length > 120) return [];
  const terms = photoLocationKey_(query).split(' ').filter(Boolean);
  if (!terms.length) return [];
  const names = new Map();
  for (const photo of photoRows_(photoTables_().photos)) {
    if (photo.removedAt || (!session.admin && photo.owner !== session.user) || photo.community !== community || !photo.locationName) continue;
    const key = photoLocationKey_(photo.locationName);
    if (terms.every(term => key.includes(term)) && !names.has(key)) names.set(key, photo.locationName);
  }
  return [...names].sort(([left], [right]) =>
    Number(right.startsWith(terms.join(' '))) - Number(left.startsWith(terms.join(' '))) || left.localeCompare(right)
  ).slice(0, 8).map(([, name]) => name);
}

// Run once from the editor as the owner.
function setupArchive_() {
  const settings = properties_();
  const book = SpreadsheetApp.openById(settings.getProperty('PHOTO_SPREADSHEET_ID'));
  DriveApp.getFolderById(settings.getProperty('PHOTO_FOLDER_ID')).getName();
  for (const [name, columns] of [['Photos', PHOTO_COLUMNS], ['Participants', PEOPLE_COLUMNS], ['Attachments', FILE_COLUMNS]]) {
    const sheet = book.getSheetByName(name) || book.insertSheet(name);
    if (sheet.getMaxColumns() < columns.length) {
      sheet.insertColumnsAfter(sheet.getMaxColumns(), columns.length - sheet.getMaxColumns());
    }
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, columns.length).setValues([columns]);
      sheet.setFrozenRows(1);
    }
  }
  photoTables_();
}

function photoRows_(table) {
  const length = table.sheet.getLastRow() - 1;
  return length ? table.sheet.getRange(2, 1, length, table.columns.length).getDisplayValues()
    .map((row, index) => Object.assign({ row: index + 2 }, Object.fromEntries(table.columns.map((key, i) => [key, row[i]])))) : [];
}

function appendPhotoRows_(table, records, rollback) {
  const start = table.sheet.getLastRow() + 1;
  const last = start + records.length - 1;
  if (last > table.sheet.getMaxRows()) {
    table.sheet.insertRowsAfter(table.sheet.getMaxRows(), Math.max(500, last - table.sheet.getMaxRows()));
  }
  const range = table.sheet.getRange(start, 1, records.length, table.columns.length);
  rollback.push(range);
  range.setNumberFormat('@').setValues(records.map(record => table.columns.map(key => {
    const value = String(record[key] ?? '');
    return /^[=+\-@']/.test(value) ? "'" + value : value;
  })));
}

function photoText_(input, key, limit, required = true) {
  const value = typeof input?.[key] === 'string' ? input[key].trim() : '';
  if ((required && !value) || value.length > limit) throw new Error('Check the ' + key + ' field.');
  return value;
}

function photoChoice_(input, key, options) {
  const value = photoText_(input, key, 40);
  if (!options.includes(value)) throw new Error('Choose a valid ' + key + '.');
  return value;
}

const PHOTO_DETAIL_LIMITS = {
  title: 100, caption: 300, story: 4000, activity: 100, creditName: 120,
  designation: 100, department: 100, phone: 25, email: 254, captured: 10
};
const PHOTO_LOCATION_FIELDS = ['community','camp','block','subBlock','upazila','union','ward','village','locationName'];

function validatePhotoCapture_(captured) {
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
  const date = new Date(captured+'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(captured) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0,10)!==captured || captured>today) throw new Error('Check the capture date.');
}

function validatePhotoCredit_(key,value) {
  if ((key==='phone'&&!/^\+?[0-9][0-9 ()-]{6,23}$/.test(value)) ||
      (key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    throw new Error('Check the photo credit phone and email.');
  }
}

function photoMetadata_(input) {
  const data=Object.fromEntries(Object.entries(PHOTO_DETAIL_LIMITS).map(([key,limit])=>[key,photoText_(input,key,limit)]));
  validatePhotoCapture_(data.captured);
  validatePhotoCredit_('phone',data.phone);
  validatePhotoCredit_('email',data.email);
  data.organization='PHD';
  data.permission=photoChoice_(input,'permission',PERMISSIONS);
  return {...data,...photoCaptureLocation_(input)};
}

function photoCaptureLocation_(input) {
  const data={};
  data.community = photoChoice_(input, 'community', ['Refugee', 'Host', 'Facility', 'Other']);
  if (data.community === 'Refugee') {
    data.camp = photoText_(input, 'camp', 120);
    const canonicalCamp = data.camp.toLowerCase().replace(/[\s_-]+/g, '');
    const knownUpazila = UPAZILAS.find(upazila => CAMP_UPAZILAS[upazila].some(camp =>
      camp.toLowerCase().replace(/[\s_-]+/g, '') === canonicalCamp));
    if (Object.prototype.hasOwnProperty.call(input, 'refugeeUpazila')) {
      data.upazila = photoChoice_(input, 'refugeeUpazila', UPAZILAS);
      if (knownUpazila && data.upazila !== knownUpazila) throw new Error('Choose a camp in the selected upazila.');
    } else if (knownUpazila) data.upazila = knownUpazila;
    data.block = photoText_(input, 'block', 120);
    data.subBlock = photoText_(input, 'subBlock', 120);
  } else if (data.community === 'Host') {
    data.upazila = photoChoice_(input, 'upazila', UPAZILAS);
    for (const key of ['union', 'ward', 'village']) data[key] = photoText_(input, key, 100);
  } else {
    data.locationName = photoText_(input, 'locationName', 120).replace(/\s+/g, ' ');
  }
  return data;
}

function photoBlob_(file, kind, index) {
  const max = kind === 'image' ? 8 * MB : kind === 'preview' ? 300 * 1024 : 4 * MB;
  const types = kind === 'image' ? ['image/jpeg', 'image/png', 'image/webp'] :
    kind === 'preview' ? ['image/jpeg'] : ['application/pdf'];
  if (!types.includes(file?.mime) || typeof file.data !== 'string' || file.data.length > Math.ceil(max / 3) * 4) {
    throw new Error('Check the file type and size.');
  }
  const bytes = Utilities.base64Decode(file.data);
  const head = Array.from(bytes.slice(0, 12), byte => (byte & 255).toString(16).padStart(2, '0')).join('');
  const valid = file.mime === 'image/jpeg' ? head.startsWith('ffd8ff') :
    file.mime === 'image/png' ? head.startsWith('89504e470d0a1a0a') :
    file.mime === 'image/webp' ? head.startsWith('52494646') && head.slice(16, 24) === '57454250' : head.startsWith('255044462d');
  if (!valid || bytes.length > max) throw new Error('The file contents or size are invalid.');
  const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }[file.mime];
  const name = kind === 'consent' ? 'consent-' + (index + 1) + '.pdf' : kind + '.' + extension;
  return { kind, name, bytes: bytes.length, blob: Utilities.newBlob(bytes, file.mime, name) };
}

function submitPhoto(token, id, input) {
  const session = photoSession_(token);
  if (typeof id !== 'string' || !ID.test(id)) throw new Error('Invalid submission ID.');
  const metadata = photoMetadata_(input);
  if (!Array.isArray(input.people) || !input.people.length || input.people.length > 30) throw new Error('Add 1–30 participants.');
  const people = input.people.map(person => {
    const age = photoText_(person, 'age', 3);
    if (!/^\d{1,3}$/.test(age) || Number(age) > 125) throw new Error('Enter a valid participant age.');
    return { id, age, participant: photoText_(person, 'participant', 120), ...participantConsent_(person) };
  });
  if (input.confirmed !== true || !Array.isArray(input.consents) || !input.consents.length || input.consents.length > 8) {
    throw new Error('Attach 1–8 signed consent PDFs and confirm consent coverage.');
  }
  const incoming = [input.image, input.preview, ...input.consents];
  if (incoming.reduce((sum, file) => sum + (typeof file?.data === 'string' ? file.data.length : 0), 0) > 17 * MB) {
    throw new Error('The combined files exceed 12 MB.');
  }
  const files = [photoBlob_(input.image, 'image'), photoBlob_(input.preview, 'preview'),
    ...input.consents.map((file, index) => photoBlob_(file, 'consent', index))];
  if (files.filter(file => file.kind !== 'preview').reduce((sum, file) => sum + file.bytes, 0) > 12 * MB) {
    throw new Error('The combined files exceed 12 MB.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  const rollback = [];
  let folder;
  try {
    const tables = photoTables_();
    const existing = photoRows_(tables.photos).find(photo => photo.id === id);
    if (existing) {
      if (existing.removedAt) throw new Error('Photo unavailable.');
      if (existing.owner !== session.user) throw new Error('Invalid submission ID.');
      return { id };
    }
    if (metadata.locationName) extendPhotoTable_(tables.photos, [PHOTO_LOCATION_COLUMN]);
    if (people.some(person => CONSENT_COLUMNS.some(key => person[key]))) extendPhotoTable_(tables.people, CONSENT_COLUMNS);
    const month = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM');
    const root = DriveApp.getFolderById(properties_().getProperty('PHOTO_FOLDER_ID'));
    const months = root.getFoldersByName(month);
    folder = (months.hasNext() ? months.next() : root.createFolder(month)).createFolder(id);
    const attachments = files.map(file => ({ id, kind: file.kind, name: file.name, bytes: file.bytes,
      fileId: folder.createFile(file.blob).getId() }));
    appendPhotoRows_(tables.people, people, rollback);
    appendPhotoRows_(tables.files, attachments, rollback);
    appendPhotoRows_(tables.photos, [{ ...metadata, id, owner: session.user,
      created: new Date().toISOString(), status: STATUSES[0] }], rollback);
    SpreadsheetApp.flush();
    return { id };
  } catch (error) {
    for (const range of rollback.reverse()) {
      try { range.clearContent(); } catch (cleanupError) { console.error('Photo row cleanup failed.'); }
    }
    if (folder) {
      try { folder.setTrashed(true); } catch (cleanupError) { console.error('Photo folder cleanup failed.'); }
    }
    throw error;
  } finally {
    lock.releaseLock();
  }
}

function photoAccess_(tables, session, id) {
  const photo = photoRows_(tables.photos).find(row => row.id === id && !row.removedAt && (session.admin || row.owner === session.user));
  if (!photo) throw new Error('Photo unavailable.');
  return photo;
}

function listPhotos(token, filters, offset) {
  const session = photoSession_(token);
  const rows = photoRows_(photoTables_().photos).filter(photo => !photo.removedAt && (session.admin || photo.owner === session.user));
  const query = String(filters?.query || '').trim().toLowerCase();
  const filtered = rows.filter(photo =>
    (!filters?.month || photo.captured.startsWith(filters.month)) &&
    (!filters?.location || [photo.camp, photo.upazila, photo.community].some(value => photoLocationKey_(value).replace(/[-\s]/g, '') === photoLocationKey_(filters.location).replace(/[-\s]/g, ''))) &&
    (!filters?.status || photo.status === filters.status) &&
    (!session.admin || !['sent', 'unsent'].includes(filters?.donorStatus) ||
      Boolean(photo.donorSubmittedDate) === (filters.donorStatus === 'sent')) &&
    (!query || [photo.title, photo.caption, photo.activity, photo.owner, photo.id, photoLocationName_(photo)].some(value => value.toLowerCase().includes(query))));
  const start = Math.max(0, Math.trunc(Number(offset) || 0));
  return { total: rows.length, pending: rows.filter(photo => photo.status === STATUSES[0]).length,
    approved: rows.filter(photo => photo.status === STATUSES[2]).length, matches: filtered.length,
    photos: filtered.reverse().slice(start, start + 12).map(photo => {
      const { id, title, caption, captured, owner, status } = photo;
      return { id, title, caption, captured, owner, status, location: photoLocationName_(photo),
        ...(session.admin && photo.donorSubmittedDate ? {
          donorName: photo.donorName, donorSubmittedDate: photo.donorSubmittedDate
        } : {}) };
    }) };
}

function getPhoto(token, id) {
  const session = photoSession_(token);
  const tables = photoTables_();
  const { row, ...photo } = photoAccess_(tables, session, id);
  if (!session.admin) for (const key of DONOR_COLUMNS) delete photo[key];
  const people = photoRows_(tables.people).filter(person => person.id === id)
    .map(participantDetails_);
  const attachments = photoRows_(tables.files).filter(file => file.id === id && file.kind !== 'preview')
    .map(({ kind, name, bytes }) => ({ kind, name, bytes }));
  return { photo, people, attachments };
}

function photoFile(token, id, name) {
  const session = photoSession_(token);
  const tables = photoTables_();
  photoAccess_(tables, session, id);
  const file = photoRows_(tables.files).find(item => item.id === id && (name === 'preview' ? item.kind === 'preview' : item.name === name));
  if (!file) throw new Error('File unavailable.');
  const blob = DriveApp.getFileById(file.fileId).getBlob();
  return { data: Utilities.base64Encode(blob.getBytes()), mime: blob.getContentType(), name: file.name };
}

function extendPhotoManagement_(table) {
  extendPhotoTable_(table,[PHOTO_LOCATION_COLUMN]);
  extendPhotoTable_(table,DONOR_COLUMNS);
  extendPhotoTable_(table,MANAGEMENT_COLUMNS);
}

function updatePhotoRow_(table,row,changes) {
  const range=table.sheet.getRange(row,1,1,table.columns.length);
  const values=range.getValues()[0],formulas=range.getFormulas()[0];
  const next=table.columns.map((column,index)=>{
    const changed=Object.prototype.hasOwnProperty.call(changes,column);
    if(!changed&&formulas[index])return formulas[index];
    const value=changed?changes[column]:values[index];
    return typeof value==='string'&&/^[=+\-@']/.test(value)?"'"+value:value;
  });
  range.setValues([next]);
  SpreadsheetApp.flush();
}

function editPhotoDetails(token,id,revision,input) {
  const session=photoSession_(token);
  if(!input||typeof input!=='object'||Array.isArray(input)||
     Object.keys(input).some(key=>key!=='location'&&!Object.prototype.hasOwnProperty.call(PHOTO_DETAIL_LIMITS,key))) {
    throw new Error('Invalid photo details.');
  }
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const tables=photoTables_(),table=tables.photos;
    const photo=photoAccess_(tables,session,id);
    if((photo.detailsUpdatedAt||'')!==revision)throw new Error('This photo changed. Reopen its details before editing.');
    const changes={};
    for(const [key,limit] of Object.entries(PHOTO_DETAIL_LIMITS)){
      if(!Object.prototype.hasOwnProperty.call(input,key))continue;
      const value=photoText_(input,key,limit);
      if(value===photo[key])continue;
      if(key==='captured')validatePhotoCapture_(value);
      validatePhotoCredit_(key,value);
      changes[key]=value;
    }
    if(input.location!==undefined){
      const location=photoCaptureLocation_(input.location);
      for(const key of PHOTO_LOCATION_FIELDS)if((photo[key]||'')!==(location[key]||''))changes[key]=location[key]||'';
    }
    if(!Object.keys(changes).length)return {id,changed:false};
    extendPhotoManagement_(table);
    updatePhotoRow_(table,photo.row,{...changes,status:STATUSES[0],reviewNote:'',reviewedBy:'',reviewedAt:'',
      detailsUpdatedAt:new Date().toISOString(),detailsUpdatedBy:session.user});
    return {id,changed:true};
  } finally {lock.releaseLock();}
}

function removePhoto(token,id) {
  const session=photoSession_(token);
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const table=photoTables_().photos;
    const photo=photoRows_(table).find(row=>row.id===id&&(session.admin||row.owner===session.user));
    if(!photo)throw new Error('Photo unavailable.');
    if(!photo.removedAt){
      extendPhotoManagement_(table);
      const start=table.columns.indexOf('removedAt')+1;
      table.sheet.getRange(photo.row,start,1,2).setNumberFormat('@').setValues([[new Date().toISOString(),session.user]]);
      SpreadsheetApp.flush();
    }
    return {id};
  } finally {lock.releaseLock();}
}

function reviewPhoto(token, id, status, note) {
  const session = photoSession_(token);
  if (!session.admin) throw new Error('Admin access required.');
  if (!STATUSES.includes(status) || status === STATUSES[0]) throw new Error('Choose a valid review status.');
  note = photoText_({ note }, 'note', 1500, status === STATUSES[1]);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const tables = photoTables_();
    const photo = photoAccess_(tables, session, id);
    tables.photos.sheet.getRange(photo.row, PHOTO_COLUMNS.indexOf('status') + 1).setValue(status);
    tables.photos.sheet.getRange(photo.row, PHOTO_COLUMNS.indexOf('reviewNote') + 1, 1, 3).setNumberFormat('@')
      .setValues([[note ? "'" + note : '', session.user, new Date().toISOString()]]);
    SpreadsheetApp.flush();
    return status;
  } finally {
    lock.releaseLock();
  }
}

function saveDonorSubmission(token, id, input) {
  const session = photoSession_(token);
  if (!session.admin) throw new Error('Admin access required.');
  const donorName = photoText_(input, 'donorName', 150);
  const donorSubmittedDate = photoText_(input, 'donorSubmittedDate', 10);
  const donorMaterial = photoText_(input, 'donorMaterial', 250, false);
  const date = new Date(donorSubmittedDate + 'T00:00:00Z');
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(donorSubmittedDate) || !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== donorSubmittedDate || donorSubmittedDate > today) {
    throw new Error('Enter a valid donor submission date, up to today.');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const tables = photoTables_();
    const photo = photoAccess_(tables, session, id);
    extendPhotoTable_(tables.photos, [PHOTO_LOCATION_COLUMN]);
    extendPhotoTable_(tables.photos, DONOR_COLUMNS);
    const values = [donorName, donorSubmittedDate, donorMaterial, session.user, new Date().toISOString()]
      .map(value => /^[=+\-@']/.test(value) ? "'" + value : value);
    tables.photos.sheet.getRange(photo.row, tables.photos.columns.indexOf(DONOR_COLUMNS[0]) + 1, 1, DONOR_COLUMNS.length)
      .setNumberFormat('@').setValues([values]);
    SpreadsheetApp.flush();
    return { donorName, donorSubmittedDate, donorMaterial };
  } finally {
    lock.releaseLock();
  }
}

function csvCell_(value) {
  const text = String(value ?? '');
  return '"' + (/^[=+\-@\t\r\n]/.test(text) ? "'" : '') + text.replace(/"/g, '""') + '"';
}

function exportPhotos(token, ids, audience) {
  const session = photoSession_(token);
  const donor = audience === 'donor';
  if (!Array.isArray(ids) || !ids.length || ids.length > 12 || new Set(ids).size !== ids.length) throw new Error('Select 1–12 records.');
  if (donor && !session.admin) throw new Error('Admin access required.');
  const tables = photoTables_();
  const photos = photoRows_(tables.photos).filter(photo => ids.includes(photo.id) && !photo.removedAt && (session.admin || photo.owner === session.user));
  if (photos.length !== ids.length || (donor && photos.some(photo => photo.status !== STATUSES[2] || photo.permission === PERMISSIONS[0]))) {
    throw new Error('The export includes unavailable or unapproved photos.');
  }
  const files = photoRows_(tables.files).filter(file => ids.includes(file.id) && (donor ? file.kind === 'preview' : file.kind !== 'preview'));
  if (files.reduce((sum, file) => sum + Number(file.bytes), 0) > 18 * MB) throw new Error('Select fewer records. ZIP exports support up to 18 MB.');
  const people = donor ? [] : photoRows_(tables.people).filter(person => ids.includes(person.id));
  const keys = donor ? ['id', 'title', 'caption', 'captured', 'creditName', 'organization'] : tables.photos.columns.filter(key => session.admin || !DONOR_COLUMNS.includes(key));
  const csv = [keys, ...photos.map(photo => keys.map(key => photo[key]))]
    .map(values => values.map(csvCell_).join(',')).join('\r\n');
  const blobs = [Utilities.newBlob('\ufeff' + csv, 'text/csv', 'Photo index.csv')];
  for (const photo of photos) {
    const info = Object.fromEntries(keys.map(key => [key, photo[key]]));
    if (!donor) info.participants = people.filter(person => person.id === photo.id)
      .map(participantDetails_);
    blobs.push(Utilities.newBlob(JSON.stringify(info, null, 2), 'application/json', photo.id + '/details.json'));
  }
  for (const file of files) blobs.push(DriveApp.getFileById(file.fileId).getBlob().setName(file.id + '/' + (donor ? 'photo.jpg' : file.name)));
  const name = donor ? 'donor-photo-package.zip' : 'photo-archive.zip';
  return { name, mime: 'application/zip', data: Utilities.base64Encode(Utilities.zip(blobs, name).getBytes()) };
}
