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

const standardRoles_ = {
  'assistant-officer-mis': 'Assistant Officer MIS',
  'officer-mis': 'Officer MIS',
  'program-team': 'Program Team'
};
const isStandardRole_ = role => Object.prototype.hasOwnProperty.call(standardRoles_, role);

function rolePermissions_(name) {
  if (name === 'hr') return {};
  if (hasFullAccess_(name)) return Object.fromEntries(schema.registers.map(register => [
    register.tab, { read: 'all', write: true }
  ]));
  const role = propertyJson_('ROLE.' + name);
  if (!role && isStandardRole_(name)) {
    const entry = name === 'assistant-officer-mis';
    return Object.fromEntries(schema.registers.filter(register=>!register.sensitive).map(register => [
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

const assignableTools_ = {
  staff:'Staff Database', staffEdit:'Staff enrollment and editing', forms:'Form Creator',
  training:'Training Database, invitations and attendance', photo:'Photo Archive',
  review:'Review clinical edit requests'
};

function toolPermissions_(role) {
  if (hasFullAccess_(role)) return Object.keys(assignableTools_);
  if (role === 'hr') return ['staff','staffEdit','forms'];
  const config = propertyJson_('ROLE.' + role);
  if (!Array.isArray(config?.tools)) return role.startsWith('custom-') ? [] : ['staff'];
  return config.tools.filter(tool => Object.prototype.hasOwnProperty.call(assignableTools_, tool));
}

function isManagedRole_(role) {
  return role.startsWith('custom-') || Array.isArray(propertyJson_('ROLE.' + role)?.tools);
}

function hasRoleAccess_(role) {
  return role === 'hr' || (isManagedRole_(role) && toolPermissions_(role).length > 0) ||
    Object.values(rolePermissions_(role)).some(rule => rule.write || rule.read !== 'none');
}

function roleCreator(token, input) {
  operator_(token, '', 'admin-edit');
  const settings = PropertiesService.getScriptProperties();
  if (input == null) return {
    tools:assignableTools_,
    registers:schema.registers.map(({tab,title}) => ({tab,title})),
    includesStandardRoles:true,
    roles:[...new Set([
      ...Object.keys(standardRoles_),
      ...settings.getKeys().filter(key => /^ROLE\.[a-z][a-z0-9_-]{0,39}$/.test(key)).map(key => key.slice(5))
    ])].sort().filter(name => !hasFullAccess_(name) && name!=='hr')
      .map(key => ({key, id:key.startsWith('custom-') ? key.slice(7) : key,
        label:propertyJson_('ROLE.' + key)?.label || (isStandardRole_(key) ? standardRoles_[key] : key),
        tools:toolPermissions_(key), registers:rolePermissions_(key)}))
  };
  const id = typeof input.id === 'string' ? input.id.trim().toLowerCase() : '';
  const label = typeof input.label === 'string' ? input.label.trim() : '';
  const existing = input.update === true ? input.key ?? 'custom-' + id : null;
  const name = existing ?? 'custom-' + id;
  const validName = typeof name === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(name) &&
    !hasFullAccess_(name) && name!=='hr';
  const validId = existing !== null ? validName && id === (name.startsWith('custom-') ? name.slice(7) : name) :
    /^[a-z][a-z0-9-]{1,31}$/.test(id);
  if (!validName || !validId || !label || label.length > 80 ||
      !Array.isArray(input.tools) || input.tools.some(tool => !Object.prototype.hasOwnProperty.call(assignableTools_, tool)) ||
      !Array.isArray(input.registers)) throw new Error(accountCreatorErrors[6]);
  const registers = Object.create(null);
  for (const item of input.registers) {
    if (!schema.registers.some(register => register.tab === item?.tab) || !['none','own','all'].includes(item.read) ||
        typeof item.write !== 'boolean') throw new Error(accountCreatorErrors[6]);
    if (item.read !== 'none' || item.write) registers[item.tab] = {read:item.read,write:item.write};
  }
  const tools = [...new Set(input.tools)];
  if (tools.includes('staffEdit') && !tools.includes('staff')) throw new Error(accountCreatorErrors[10]);
  if (!tools.length && !Object.keys(registers).length && input.update!==true) throw new Error(accountCreatorErrors[2]);
  if (tools.includes('review') && !schema.registers.some(register=>(centralClinicalEnabled_() || register.department!=='iycf') && registers[register.tab]?.read==='all')) throw new Error(accountCreatorErrors[7]);
  const key = 'ROLE.' + name;
  return locked_(() => {
    operator_(token, '', 'admin-edit');
    const previous = propertyJson_(key);
    if (Boolean(previous || isStandardRole_(name)) !== (input.update === true)) throw new Error(accountCreatorErrors[8]);
    settings.setProperty(key, JSON.stringify({...previous,label,tools,registers}));
    return {key:name,id,label,tools,registers};
  });
}

function accountProfile_(profile) {
  const result = {};
  for (const [key, max] of Object.entries({fullName:160,email:254,phone:30,designation:120,station:160,supervisorName:160,supervisorPhone:30})) {
    const value = typeof profile?.[key] === 'string' ? profile[key].trim() : '';
    if (value.length > max || (!key.startsWith('supervisor') && !value)) throw new Error(accountCreatorErrors[5]);
    result[key] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email) ||
      [result.phone,result.supervisorPhone].some(value=>value&&(!/^\+?[0-9 ().-]+$/.test(value)||value.replace(/\D/g,'').length<7))) {
    throw new Error(accountCreatorErrors[5]);
  }
  return result;
}

function myProfile(token, input) {
  const actor = operator_(token, '', 'profile');
  const key = 'USER.' + actor.userId;
  if (input == null) {
    const profile = account_(actor.userId).profile || {};
    return {userId:actor.userId, ...profile};
  }
  if (typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== 1 || !Object.prototype.hasOwnProperty.call(input, 'photo')) {
    throw new Error(accountCreatorErrors[11]);
  }
  const photo = input.photo;
  if (typeof photo !== 'string' || photo.length > 6000 ||
      (photo && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))) {
    throw new Error(accountCreatorErrors[9]);
  }
  return locked_(() => {
    operator_(token, '', 'profile');
    const account=account_(actor.userId);
    const profile={...account.profile};
    if (photo) profile.photo=photo;
    else delete profile.photo;
    PropertiesService.getScriptProperties().setProperty(key, JSON.stringify({...account,profile}));
    return {userId:actor.userId, ...profile};
  });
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
  if (!hasRoleAccess_(account.role)) return null;
  const entropy = Utilities.getUuid() + Utilities.getUuid() + Date.now();
  const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
  const expires = Date.now() + sessionSeconds * 1000;
  CacheService.getScriptCache().put('session:' + digest_(token), JSON.stringify({
    userId, expires, role: account.role, version: digest_(secret + account.hash)
  }), sessionSeconds);
  const tools = toolPermissions_(account.role);
  const managedRole = isManagedRole_(account.role);
  return { token, userId, role: account.role, permissions, tools, managedRole, expires,
    canManageRecords: hasFullAccess_(account.role), canReviewEdits: account.role !== 'hr' && (tools.includes('review') || (!managedRole && canReviewEdits_(userId))) };
}

// Central routing is an explicit cutover switch on the main project only.
function centralClinicalEnabled_() {
  const settings = PropertiesService.getScriptProperties();
  return settings.getProperty('IYCF_BRIDGE_ROLE') !== 'receiver' &&
    settings.getProperty('CLINICAL_CENTRALIZED') === 'true';
}

function operator_(token, tab, action) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Sign in again.');
  const cached = CacheService.getScriptCache().get('session:' + digest_(token));
  if (!cached) throw new Error('Sign in again.');
  const session = JSON.parse(cached);
  const settings = PropertiesService.getScriptProperties();
  if (session.expires <= Date.now()) throw new Error('Sign in again.');
  const mode = settings.getProperty('IYCF_BRIDGE_ROLE');
  const central = centralClinicalEnabled_();
  if (mode === 'receiver' && !session.iycfBridge) throw new Error('Sign in again.');
  let permissions, admin, reviewer, managedRole=false, tools=[];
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
    tools = toolPermissions_(account.role);
    managedRole = isManagedRole_(account.role);
    reviewer = tools.includes('review') || (!managedRole && canReviewEdits_(session.userId));
  }
  if (session.role === 'hr' && !['staff-directory', 'form-creator', 'profile'].includes(action)) {
    throw new Error('Access denied for this register.');
  }
  const isIycfRegister = schema.registers.some(register => register.tab === tab && register.department === 'iycf');
  if ((mode === 'issuer' && !central && isIycfRegister && !['iycf-ticket','clinical-write'].includes(action)) ||
      (session.iycfBridge && ((tab && !isIycfRegister) || (!tab && action === 'admin-edit')))) throw new Error('Access denied for this register.');
  const permission = permissions[tab];
  const allowed = action === 'profile' ? !session.iycfBridge :
    action === 'staff-directory' ? tools.includes('staff') :
    action === 'training-tool' ? tools.includes('training') :
    action === 'photo-tool' ? tools.includes('photo') :
    action === 'iycf-ticket' ? mode === 'issuer' && !central && !session.iycfBridge :
    action === 'form-creator' ? tools.includes('forms') :
    action === 'admin-edit' ? admin :
    action === 'edit-review' ? reviewer :
    action === 'edit-own' ? Object.values(permissions).some(rule => rule.write) :
    action === 'search' ? Object.values(permissions).some(rule => rule.read !== 'none') :
    permission && (['write','clinical-write'].includes(action) ? permission.write : permission.read !== 'none');
  if (!allowed) {
    throw new Error('Access denied for this register.');
  }
  const spreadsheetId = settings.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId && !session.iycfBridge) throw new Error('The PHD data store has not been configured.');
  return { userId: session.userId, role:session.role, spreadsheetId, readScope: permission?.read, permissions, tools, admin, reviewer, managedRole, expires:session.expires, iycfBridge:Boolean(session.iycfBridge), editScope:session.iycfBridge ? 'iycf' : mode === 'issuer' && !central ? 'general' : '' };
}

function logout(token) {
  if (typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    CacheService.getScriptCache().remove('session:' + digest_(token));
  }
}

const accountCreatorErrors = [
  'Access denied for this register.',
  'Use a valid Dataverse User ID with 3–64 characters.',
  'Choose access to at least one tool or register.',
  'Use a password with at least 12 characters and no more than 72 UTF-8 bytes.',
  'That User ID is already registered.',
  'Enter valid profile details, including name, email, contact number, designation and work station.',
  'Enter a valid role name and choose supported permissions.',
  'Edit review requires full read access to at least one eligible clinical register.',
  'That role ID already exists or is unavailable.',
  'Choose a valid profile photo.',
  'Enable Staff Database before allowing staff enrollment and editing.',
  'Only the profile photo can be changed in My Profile.'
];

function hasFullAccess_(role) {
  return role === 'admin' || role === 'project-coordinator';
}

function manageableRoles_() {
  const roles = new Map([
    ['project-coordinator', 'Project Coordinator (full access)'],
    ['admin', 'Administrator (full access)'],
    ['hr', 'HR (staff records)'],
    ...Object.entries(standardRoles_)
  ]);
  for (const key of PropertiesService.getScriptProperties().getKeys()) {
    const match = /^ROLE\.([a-z][a-z0-9_-]{0,39})$/.exec(key);
    if (!match || hasFullAccess_(match[1]) || match[1]==='hr') continue;
    roles.set(match[1], propertyJson_(key)?.label || roles.get(match[1]) || match[1]);
  }
  return Array.from(roles, ([value, label]) => ({ value, label })).filter(({ value }) =>
    hasRoleAccess_(value));
}

function accountCreatorRoles(token, profileSupport) {
  operator_(token, '', 'admin-edit');
  const roles=manageableRoles_();
  return profileSupport===true ? {roles,profiles:true} : roles;
}

function createDataverseAccount(token, input) {
  const actor = operator_(token, '', 'admin-edit');
  const userId = typeof input?.userId === 'string' ? input.userId.trim().toLowerCase() : '';
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(userId) || /^(chw-|photo-admin-)/.test(userId)) {
    throw new Error(accountCreatorErrors[1]);
  }
  const { role, password } = input || {};
  const profile = accountProfile_(input?.profile);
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
    settings.setProperty(key, JSON.stringify({ enabled:true, role, hash, profile, createdBy:actor.userId, createdAt:new Date().toISOString() }));
    return { userId, role };
  } finally {
    lock.releaseLock();
  }
}
