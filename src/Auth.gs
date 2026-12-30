const sessionSeconds = 1800;
const dummyPasswordHash = '$2b$12$OAKriZ9YLSAxA1Nl/OjNgu2tHIquql9v5CaSAJz/vUMTbHvtbXACy';

function propertyJson_(name) {
  const content = PropertiesService.getScriptProperties().getProperty(name);
  return content ? JSON.parse(content) : null;
}

function account_(userId) {
  const account = propertyJson_('USER.' + userId);
  return account?.enabled === true &&
    typeof account.role === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(account.role) &&
    typeof account.hash === 'string' && /^\$2b\$12\$[./A-Za-z0-9]{53}$/.test(account.hash)
    ? account : null;
}

function rolePermissions_(name) {
  if (name === 'hr') return {};
  if (hasFullAccess_(name)) return Object.fromEntries(schema.registers.map(register => [
    register.tab, { read: 'all', write: true }
  ]));
  const role = propertyJson_('ROLE.' + name);
  if (!role && ['assistant-officer-mis', 'officer-mis', 'program-team'].includes(name)) {
    const entry = name === 'assistant-officer-mis';
    return Object.fromEntries(schema.registers.map(register => [
      register.tab, { read: entry ? 'none' : 'all', write: entry }
    ]));
  }
  if (!role || typeof role.registers !== 'object' || !role.registers) return Object.create(null);
  const permissions = Object.create(null);
  for (const register of schema.registers) {
    const rule = role.registers[register.tab];
    if (rule && ['own', 'all', 'none'].includes(rule.read) && typeof rule.write === 'boolean') {
      permissions[register.tab] = { read: rule.read, write: rule.write };
    }
  }
  return permissions;
}

function digest_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value));
}

function throttleLogin_(userId) {
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const now = Date.now();
    const budgets = [
      { key: 'login:all:' + Math.floor(now / 60000), max: 60, seconds: 60 },
      { key: 'login:user:' + digest_(userId) + ':' + Math.floor(now / 900000), max: 8, seconds: 900 }
    ];
    const counts = budgets.map(budget => Number(cache.get(budget.key) || 0));
    if (budgets.some((budget, index) => counts[index] >= budget.max)) return false;
    budgets.forEach((budget, index) => cache.put(budget.key, String(counts[index] + 1), budget.seconds));
    return true;
  } finally {
    lock.releaseLock();
  }
}

function login(userId, password) {
  if (PropertiesService.getScriptProperties().getProperty('IYCF_BRIDGE_ROLE') === 'receiver') return null;
  if (typeof userId !== 'string' || typeof password !== 'string' || password.length > 72) return null;
  userId = userId.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(userId) || !password || globalThis.bcrypt.truncates(password)) return null;
  if (!throttleLogin_(userId)) return null;
  const account = account_(userId);
  if (!globalThis.bcrypt.compareSync(password, account?.hash || dummyPasswordHash) || !account) return null;
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('SESSION_SECRET');
  if (!secret || !/^[a-f0-9]{64}$/.test(secret) || !settings.getProperty('SPREADSHEET_ID')) {
    throw new Error('Staff access has not been configured.');
  }
  const permissions = rolePermissions_(account.role);
  if (account.role !== 'hr' && !Object.values(permissions).some(rule => rule.write || rule.read !== 'none')) return null;
  const entropy = Utilities.getUuid() + Utilities.getUuid() + Date.now();
  const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
  const expires = Date.now() + sessionSeconds * 1000;
  CacheService.getScriptCache().put('session:' + digest_(token), JSON.stringify({
    userId, expires, role: account.role, version: digest_(secret + account.hash)
  }), sessionSeconds);
  return { token, userId, role: account.role, permissions, expires,
    canManageRecords: hasFullAccess_(account.role), canReviewEdits: account.role !== 'hr' && (hasFullAccess_(account.role) || canReviewEdits_(userId)) };
}

function operator_(token, tab, action) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Sign in again.');
  const cached = CacheService.getScriptCache().get('session:' + digest_(token));
  if (!cached) throw new Error('Sign in again.');
  const session = JSON.parse(cached);
  const settings = PropertiesService.getScriptProperties();
  if (session.expires <= Date.now()) throw new Error('Sign in again.');
  const mode = settings.getProperty('IYCF_BRIDGE_ROLE');
  if (mode === 'receiver' && !session.iycfBridge) throw new Error('Sign in again.');
  let permissions, admin, reviewer;
  if (session.iycfBridge) {
    const secret = settings.getProperty('IYCF_BRIDGE_SECRET');
    if (mode !== 'receiver' || !secret || session.iycfBridge !== digest_(secret)) throw new Error('Sign in again.');
    permissions = session.permissions;
    admin = session.admin;
    reviewer = session.reviewer;
  } else {
    const account = account_(session.userId);
    const secret = settings.getProperty('SESSION_SECRET');
    if (!account || !secret || session.role !== account.role ||
        session.version !== digest_(secret + account.hash)) throw new Error('Sign in again.');
    permissions = rolePermissions_(account.role);
    admin = hasFullAccess_(account.role);
    reviewer = admin || canReviewEdits_(session.userId);
  }
  if (session.role === 'hr' && !['staff-directory', 'form-creator'].includes(action)) {
    throw new Error('Access denied for this register.');
  }
  const isIycfRegister = schema.registers.some(register => register.tab === tab && register.department === 'iycf');
  if ((mode === 'issuer' && isIycfRegister && action !== 'iycf-ticket') ||
      (session.iycfBridge && ((tab && !isIycfRegister) || (!tab && action === 'admin-edit')))) throw new Error('Access denied for this register.');
  const permission = permissions[tab];
  const allowed = action === 'staff-directory' ? !session.iycfBridge :
    action === 'iycf-ticket' ? mode === 'issuer' && !session.iycfBridge :
    action === 'form-creator' ? !session.iycfBridge && (admin || session.role === 'hr') :
    action === 'admin-edit' ? admin :
    action === 'edit-review' ? reviewer :
    action === 'edit-own' ? Object.values(permissions).some(rule => rule.write) :
    action === 'search' ? Object.values(permissions).some(rule => rule.read !== 'none') :
    permission && (action === 'write' ? permission.write : permission.read !== 'none');
  if (!allowed) {
    throw new Error('Access denied for this register.');
  }
  const spreadsheetId = settings.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId && !session.iycfBridge) throw new Error('The PHD data store has not been configured.');
  return { userId: session.userId, role:session.role, spreadsheetId, readScope: permission?.read, permissions, admin, reviewer, expires:session.expires, iycfBridge:Boolean(session.iycfBridge), editScope:session.iycfBridge ? 'iycf' : mode === 'issuer' ? 'general' : '' };
}

function logout(token) {
  if (typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    CacheService.getScriptCache().remove('session:' + digest_(token));
  }
}

const accountCreatorErrors = [
  'Access denied for this register.',
  'Use a valid Dataverse User ID with 3–64 characters.',
  'Choose a role with access to at least one register.',
  'Use a password with at least 12 characters and no more than 72 UTF-8 bytes.',
  'That User ID is already registered.'
];

function hasFullAccess_(role) {
  return role === 'admin' || role === 'project-coordinator';
}

function manageableRoles_() {
  const roles = new Map([
    ['project-coordinator', 'Project Coordinator (full access)'],
    ['admin', 'Administrator (full access)'],
    ['hr', 'HR (staff records)'],
    ['assistant-officer-mis', 'Assistant Officer MIS'],
    ['officer-mis', 'Officer MIS'],
    ['program-team', 'Program Team']
  ]);
  for (const key of PropertiesService.getScriptProperties().getKeys()) {
    const match = /^ROLE\.([a-z][a-z0-9_-]{0,39})$/.exec(key);
    if (match && !roles.has(match[1])) roles.set(match[1], match[1]);
  }
  return Array.from(roles, ([value, label]) => ({ value, label })).filter(({ value }) =>
    value==='hr'||Object.values(rolePermissions_(value)).some(rule => rule.write || rule.read !== 'none'));
}

function accountCreatorRoles(token) {
  operator_(token, '', 'admin-edit');
  return manageableRoles_();
}

function createDataverseAccount(token, input) {
  const actor = operator_(token, '', 'admin-edit');
  const userId = typeof input?.userId === 'string' ? input.userId.trim().toLowerCase() : '';
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(userId) || /^(chw-|photo-admin-)/.test(userId)) {
    throw new Error(accountCreatorErrors[1]);
  }
  const { role, password } = input || {};
  if (!manageableRoles_().some(item => item.value === role)) throw new Error(accountCreatorErrors[2]);
  if (typeof password !== 'string' || password.length > 72 || Array.from(password).length < 12 ||
      !password.trim() || globalThis.bcrypt.truncates(password)) throw new Error(accountCreatorErrors[3]);
  const key = 'USER.' + userId;
  const settings = PropertiesService.getScriptProperties();
  if (settings.getProperty(key) !== null) throw new Error(accountCreatorErrors[4]);
  const saltSeed = 'dataverse-account-salt:' + Utilities.getUuid() + ':' + Utilities.getUuid();
  const saltBytes = Utilities.computeHmacSha256Signature(saltSeed, settings.getProperty('SESSION_SECRET'))
    .slice(0, 16).map(byte => byte & 255);
  const salt = '$2b$12$' + globalThis.bcrypt.encodeBase64(saltBytes, 16);
  const hash = globalThis.bcrypt.hashSync(password, salt);
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    operator_(token, '', 'admin-edit');
    if (settings.getProperty(key) !== null) throw new Error(accountCreatorErrors[4]);
    settings.setProperty(key, JSON.stringify({ enabled:true, role, hash, createdBy:actor.userId, createdAt:new Date().toISOString() }));
    return { userId, role };
  } finally {
    lock.releaseLock();
  }
}
