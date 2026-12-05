const byId = id => document.getElementById(id);
const live = Boolean(window.google?.script?.run);
const form = byId('record-form');
let operator = null;
let active;
let requestId;
let saving = false;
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
  if (saving) return;
  if (clear && active && Object.values(readForm()).some(Boolean) &&
      !window.confirm('Discard the unsaved entries and open this register?')) return;
  active = register;
  requestId = crypto.randomUUID();
  touched.clear();
  byId('form-title').textContent = register.title;
  byId('form-description').textContent = register.description;
  byId('mode').textContent = operator ? 'Staff workspace · ' + operator : 'Form preview · Use fictional entries only';
  byId('save').textContent = operator ? 'Save record' : 'Check record';
  byId('save-status').textContent = '';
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
  if (!operator) {
    byId('save-status').textContent = 'Preview checks passed. Preview entries are discarded when you close or clear the form.';
    return;
  }
  saving = true;
  form.querySelectorAll('fieldset, button').forEach(control => control.disabled = true);
  byId('save-status').textContent = 'Saving…';
  const complete = () => {
    saving = false;
    form.querySelectorAll('fieldset, button').forEach(control => control.disabled = false);
  };
  const data = Object.fromEntries([...form.querySelectorAll('input, textarea, select')].map(control => [control.name, control.value]));
  google.script.run.withSuccessHandler(response => {
    complete();
    if (response.errors) {
      displayErrors(response.errors, true);
      byId(Object.keys(response.errors)[0])?.focus();
      byId('save-status').textContent = 'Review the highlighted fields.';
      return;
    }
    renderRegister(active, false);
    byId('save-status').textContent = 'Record saved. Receipt ' + response.id;
  }).withFailureHandler(() => {
    complete();
    byId('save-status').textContent = 'Saving could not be confirmed. Retry this submission or contact your PHD administrator.';
  }).saveRecord(active.tab, data, requestId);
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
byId('explore').addEventListener('click', goToRegisters);
byId('guide-link').addEventListener('click', openGuide);
byId('guide-section-link').addEventListener('click', openGuide);
byId('guide-back').addEventListener('click', () => show(beforeGuide));
byId('back').addEventListener('click', () => {
  openLanding();
  byId('registers').scrollIntoView();
});
byId('preview').addEventListener('click', () => renderRegister(schema.registers[0]));
byId('login').addEventListener('click', () => {
  if (!live) {
    if (deploymentUrl) window.location.assign(deploymentUrl);
    else byId('login-status').textContent = 'Live sign-in becomes available after your PHD administrator connects the Google Workspace deployment.';
    return;
  }
  if (operator && active) {
    show('workspace');
    return;
  }
  if (active && Object.values(readForm()).some(Boolean) &&
      !window.confirm('Discard the preview entries and open the staff workspace?')) return;
  byId('login').disabled = true;
  google.script.run.withSuccessHandler(session => {
    operator = session.email;
    byId('login').disabled = false;
    byId('login').textContent = 'Open staff workspace';
    byId('preview').hidden = true;
    renderRegister(schema.registers[0], false);
  }).withFailureHandler(() => {
    byId('login').disabled = false;
    byId('login-status').textContent = 'Access unavailable. Use your approved PHD account or contact your administrator.';
  }).openSession();
});

for (const register of schema.registers) {
  const card = node('button', '', 'card');
  card.type = 'button';
  card.append(node('span', register.tab, 'code'), node('strong', register.title), node('span', register.description, 'muted'));
  card.addEventListener('click', () => {
    if (active === register) show('workspace');
    else renderRegister(register);
  });
  byId('cards').append(card);
}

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
