const byId = id => document.getElementById(id);
const appsScriptFrame = Boolean(window.google?.script?.run);
let signInReady = appsScriptFrame;

async function callBackend(action, ...args) {
  if (appsScriptFrame) {
    return new Promise((resolve, reject) => {
      const run = google.script.run.withSuccessHandler(resolve).withFailureHandler(reject);
      run[action](...args);
    });
  }
  // A simple cross-origin request lets Apps Script redirect the response to ContentService.
  const response = await fetch(deploymentUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ action, args }),
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error('Dataverse is unavailable.');
  const result = await response.json();
  if (result.ok !== true) throw new Error(result.error || 'Dataverse is unavailable.');
  return result.data;
}
const form = byId('record-form');
let operator = null;
let active;
let requestId;
let saving = false;
let expiresTimer;
let recordsCursor;
let recordsRequest;
let currentSection = 'landing';
const touched = new Set();

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function show(section) {
  if (saving) return;
  currentSection = section;
  for (const id of ['landing', 'workspace', 'guide']) byId(id).hidden = id !== section;
  if (section === 'workspace') byId('form-title').focus();
  if (section === 'guide') byId('guide-title').focus();
}

function optionList(select, options, blank = true) {
  if (blank) select.add(new Option('Select…', ''));
  options.forEach(option => select.add(new Option(option.label, option.value)));
}

function renderField(field) {
  const wrapper = node('div', '', 'field' + (field.type === 'textarea' ? ' wide' : ''));
  const label = node('label', field.label + (field.required ? ' *' : ''));
  label.htmlFor = field.id;
  wrapper.append(label);
  const select = field.type === 'select';
  const control = node(select ? 'select' : field.type === 'textarea' ? 'textarea' : 'input');
  control.id = control.name = field.id;
  control.required = Boolean(field.required);
  control.setAttribute('aria-describedby', 'error-' + field.id);
  if (select) optionList(control, schema.options[field.options]);
  if (control.tagName === 'INPUT') {
    control.type = ['date', 'time'].includes(field.type) ? field.type : 'text';
    if (['age', 'number'].includes(field.type)) control.inputMode = 'decimal';
    control.maxLength = 250;
    if (field.type === 'calculated') {
      control.readOnly = true;
      control.placeholder = 'Calculated from weight and height';
    }
  }
  if (control.tagName === 'TEXTAREA') control.maxLength = 2000;
  if (field.type === 'age') {
    const pair = node('div', '', 'age');
    const unit = node('select');
    unit.name = field.id + 'unit';
    unit.setAttribute('aria-label', 'Age unit');
    optionList(unit, [{value:'years',label:'Years'},{value:'months',label:'Months'}], false);
    pair.append(control, unit);
    wrapper.append(pair);
  } else {
    wrapper.append(control);
  }
  const error = node('small');
  error.id = 'error-' + field.id;
  wrapper.append(error);
  return wrapper;
}

function renderRegister(register, clear = true) {
  const permission = operator?.permissions[register.tab];
  if (saving || !permission || (!permission.write && permission.read === 'none')) return;
  if (clear && active && Object.values(readForm()).some(Boolean) &&
      !window.confirm('Discard the unsaved entries and open this register?')) return;
  active = register;
  requestId = crypto.randomUUID();
  touched.clear();
  byId('form-title').textContent = register.title;
  byId('form-description').textContent = register.description;
  byId('mode').textContent = 'Staff workspace · ' + operator.userId;
  byId('entry-layout').hidden = !permission.write;
  byId('open-records').hidden = permission.read === 'none';
  byId('records-list').replaceChildren();
  byId('records-status').textContent = '';
  byId('load-records').disabled = false;
  byId('load-records').textContent = 'Load records';
  recordsCursor = null;
  recordsRequest = null;
  byId('save-status').textContent = '';
  if (!permission.write) {
    byId('form-fields').replaceChildren();
    show('workspace');
    openRecords();
    return;
  }
  byId('form-fields').replaceChildren(...register.groups.map(group => {
    const panel = node('fieldset', '', 'panel');
    panel.append(node('legend', group.title));
    const grid = node('div', '', 'fields');
    grid.append(...group.fields.map(renderField));
    panel.append(grid);
    return panel;
  }));
  refresh();
  show('workspace');
}

function readForm() {
  const data = Object.fromEntries(new FormData(form));
  return Object.fromEntries(Object.entries(data).filter(([key]) => !key.endsWith('unit') || data[key.slice(0, -4)]));
}

function displayErrors(errors, all) {
  for (const field of fieldsFor(active)) {
    const error = all || touched.has(field.id) ? errors[field.id] : '';
    byId('error-' + field.id).textContent = error || '';
    byId(field.id).setAttribute('aria-invalid', Boolean(error));
  }
}

function refresh(all = false) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Dhaka' }).format(new Date());
  const data = readForm();
  const result = checkRecord(active, data, today);
  const required = fieldsFor(active).filter(field => field.required);
  const completed = required.filter(field => data[field.id] && !result.errors[field.id]).length;
  const count = Object.keys(result.errors).length;
  byId('progress').textContent = completed + ' of ' + required.length + ' required fields complete';
  byId('quality-status').textContent = count ? count + ' field' + (count === 1 ? ' needs' : 's need') + ' attention.' : 'Required checks passed.';
  byId('warnings').replaceChildren(...result.warnings.map(warning => node('li', warning)));
  if (active.tab === 'NCD') byId('c45').value = result.values.c45 ?? '';
  displayErrors(result.errors, all);
  return result;
}

form.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.defaultPrevented || event.isComposing ||
      event.altKey || event.ctrlKey || event.metaKey) return;

  const field = event.target;
  if (!field.matches('input, select, textarea')) return;
  if (event.shiftKey && field.matches('textarea')) return;
  event.preventDefault();
  if (event.shiftKey || event.repeat) return;

  const fields = Array.from(form.querySelectorAll('input, select, textarea'))
    .filter(control => !control.matches(':disabled, [readonly], [type="hidden"]') && control.getClientRects().length);
  const index = fields.indexOf(field);
  if (index >= 0) (fields[index + 1] ?? byId('save')).focus();
});

form.addEventListener('input', event => {
  touched.add(event.target.name.replace(/unit$/, ''));
  byId('save-status').textContent = '';
  refresh();
});

byId('clear').addEventListener('click', () => {
  if (!saving && (!Object.values(readForm()).some(Boolean) || window.confirm('Clear the current form?'))) renderRegister(active, false);
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (saving) return;
  const result = refresh(true);
  const firstError = Object.keys(result.errors)[0];
  if (firstError) {
    byId(firstError)?.focus();
    return;
  }
  if (!operator?.permissions[active.tab]?.write) return;
  const session = operator;
  saving = true;
  form.querySelectorAll('fieldset, button').forEach(control => control.disabled = true);
  byId('save-status').textContent = 'Saving…';
  const complete = () => {
    saving = false;
    form.querySelectorAll('fieldset, button').forEach(control => control.disabled = false);
  };
  const data = Object.fromEntries([...form.querySelectorAll('input, textarea, select')].map(control => [control.name, control.value]));
  callBackend('saveRecord', session.token, active.tab, data, requestId).then(response => {
    if (operator !== session) return;
    complete();
    if (response.errors) {
      displayErrors(response.errors, true);
      byId(Object.keys(response.errors)[0])?.focus();
      byId('save-status').textContent = 'Review the highlighted fields.';
      return;
    }
    renderRegister(active, false);
    byId('save-status').textContent = 'Record saved. Receipt ' + response.id;
  }).catch(error => {
    if (operator !== session) return;
    complete();
    if (!handleExpired(error)) {
      byId('save-status').textContent = 'Saving could not be confirmed. Retry this submission or contact your PHD administrator.';
    }
  });
});

function openLanding(event) {
  event?.preventDefault();
  show('landing');
}

let beforeGuide = 'landing';
function openGuide(event) {
  event.preventDefault();
  if (saving) return;
  beforeGuide = currentSection;
  show('guide');
}

byId('home').addEventListener('click', openLanding);
function goToRegisters(event) {
  openLanding(event);
  byId('registers').scrollIntoView();
}
byId('register-link').addEventListener('click', goToRegisters);
byId('explore').addEventListener('click', event => {
  if (operator) goToRegisters(event);
  else {
    event.preventDefault();
    byId('login-title').focus();
  }
});
byId('guide-link').addEventListener('click', openGuide);
byId('guide-section-link').addEventListener('click', openGuide);
byId('guide-back').addEventListener('click', () => show(beforeGuide));
byId('back').addEventListener('click', goToRegisters);

function handleExpired(error) {
  if (!String(error?.message).includes('Sign in again.')) return false;
  endSession('Your session ended. Sign in again.');
  return true;
}

function endSession(message) {
  const token = operator?.token;
  operator = null;
  active = null;
  saving = false;
  clearTimeout(expiresTimer);
  byId('record-dialog').close();
  byId('form-fields').replaceChildren();
  byId('records-list').replaceChildren();
  byId('cards').replaceChildren();
  byId('registers').hidden = true;
  byId('register-link').hidden = true;
  byId('logout').hidden = true;
  byId('login-form').hidden = false;
  byId('login-status').textContent = message;
  byId('explore').textContent = 'Staff sign-in ↓';
  show('landing');
  byId('user-id').focus();
  if (token) callBackend('logout', token).catch(() => {});
}

byId('logout').addEventListener('click', () => endSession('You are signed out.'));
byId('login-form').hidden = !signInReady;
if (!signInReady && deploymentUrl) {
  byId('login-status').textContent = 'Connecting to staff sign-in…';
  callBackend('status').then(status => {
    if (status?.version !== 1) throw new Error('Backend update required.');
    signInReady = true;
    byId('login-form').hidden = false;
    byId('login-status').textContent = '';
  }).catch(() => {
    byId('login-status').textContent = 'Website sign-in is unavailable. You can open the existing staff portal.';
    byId('login-redirect').hidden = false;
  });
} else if (!signInReady) {
  byId('login-status').textContent = 'Staff sign-in will open after the PHD administrator connects Apps Script.';
}
byId('login-redirect').addEventListener('click', () => window.location.assign(deploymentUrl));

byId('login-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!signInReady || operator) return;
  const userId = byId('user-id').value;
  const password = byId('password').value;
  byId('password').value = '';
  byId('login').disabled = true;
  byId('login-status').textContent = 'Signing in…';
  callBackend('login', userId, password).then(session => {
    byId('login').disabled = false;
    if (!session) {
      byId('login-status').textContent = 'Sign-in failed. Check your User ID and password or try again later.';
      byId('password').focus();
      return;
    }
    operator = session;
    expiresTimer = setTimeout(() => endSession('Your session ended. Sign in again.'), Math.max(0, session.expires - Date.now()));
    byId('login-form').hidden = true;
    byId('login-status').textContent = 'Signed in as ' + session.userId + ' · ' + session.role;
    byId('logout').hidden = false;
    byId('registers').hidden = false;
    byId('register-link').hidden = false;
    byId('explore').textContent = 'Open assigned registers ↓';
    for (const register of schema.registers) {
      const permission = session.permissions[register.tab];
      if (!permission || (!permission.write && permission.read === 'none')) continue;
      const card = node('button', '', 'card');
      card.type = 'button';
      const access = [permission.write && 'Entry', permission.read !== 'none' && 'Read'].filter(Boolean).join(' · ');
      card.append(node('span', register.tab + ' · ' + access, 'code'), node('strong', register.title), node('span', register.description, 'muted'));
      card.addEventListener('click', () => {
        if (active !== register) renderRegister(register);
        else {
          show('workspace');
          if (!permission.write) openRecords();
        }
      });
      byId('cards').append(card);
    }
    byId('registers').scrollIntoView();
    byId('cards').querySelector('button')?.focus({ preventScroll: true });
  }).catch(() => {
    byId('login').disabled = false;
    byId('login-status').textContent = 'Sign-in is unavailable. Try again or contact your PHD administrator.';
  });
});

function openRecords() {
  if (!active || !operator || operator.permissions[active.tab]?.read === 'none') return;
  const dialog = byId('record-dialog');
  if (dialog.open) return;
  byId('records-title').textContent = active.title + ' records';
  dialog.showModal();
  byId('load-records').click();
}

byId('open-records').addEventListener('click', openRecords);
byId('record-dialog').addEventListener('close', () => {
  if (byId('record-dialog').open) return;
  recordsRequest = null;
  recordsCursor = null;
  byId('records-list').replaceChildren();
  byId('records-status').textContent = '';
  byId('load-records').disabled = false;
  byId('load-records').textContent = 'Load records';
});

byId('load-records').addEventListener('click', () => {
  const session = operator;
  const register = active;
  const button = byId('load-records');
  if (!session || !register || !byId('record-dialog').open || session.permissions[register.tab].read === 'none') return;
  const request = Symbol();
  recordsRequest = request;
  button.disabled = true;
  byId('records-status').textContent = 'Loading…';
  callBackend('listRecords', session.token, register.tab, recordsCursor).then(page => {
    if (operator !== session || request !== recordsRequest) return;
    const fields = fieldsFor(register);
    for (const record of page.records) {
      const details = node('details');
      details.append(node('summary', 'Register serial ' + record.values[0] + ' · ' + record.submitted));
      const list = node('dl');
      list.append(node('dt', 'Submitted by'), node('dd', record.operator));
      if (record.flags) list.append(node('dt', 'DQA flags'), node('dd', record.flags));
      fields.forEach((field, index) => {
        if (record.values[index]) list.append(node('dt', field.label), node('dd', record.values[index]));
      });
      details.append(list);
      byId('records-list').append(details);
    }
    recordsCursor = page.next;
    button.disabled = page.next === null;
    button.textContent = page.next === null ? 'No more records' : 'Load older records';
    byId('records-status').textContent = page.records.length ? '' : page.next === null ? 'No more matching records.' : 'No matching records on this page.';
  }).catch(error => {
    if (operator !== session || request !== recordsRequest || handleExpired(error)) return;
    button.disabled = false;
    byId('records-status').textContent = 'Records could not be loaded.';
  });
});

const guideSections = {
  status:'Patient status', consultation:'Consultation', community:'Community', sex:'Sex',
  disability:'Disability types', disease:'General disease codes', ncd:'NCD disease codes',
  tobacco:'Tobacco use', referral:'Referral reason', binary:'NCD responses'
};
for (const [key, title] of Object.entries(guideSections)) {
  const detail = node('details', '', 'panel');
  const list = node('ul');
  list.append(...schema.options[key].map(option => node('li', option.label)));
  detail.append(node('summary', title), list);
  byId('guide-data').append(detail);
}
