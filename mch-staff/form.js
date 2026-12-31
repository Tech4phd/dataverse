'use strict';
expandStaticDataverseLabels(document);

const dataverseBack = document.getElementById('dataverse-back');
if (dataverseBack) dataverseBack.hidden = new URLSearchParams(location.search).get('from') !== 'dataverse';
const form = document.getElementById('contact-form');
attachWritingFields(form,{'input[name=department]':'department','textarea[name=responsibilities]':'programme','textarea[name=comments]':'general'});
const submit = document.getElementById('submit');
const status = document.getElementById('form-status');
const designation = document.getElementById('designation');
const otherFields = document.getElementById('other-designation-fields');
const otherDesignation = document.getElementById('other-designation');
const suggestions = document.getElementById('designation-options');
let endpoint = '';
let receipt = crypto.randomUUID();
let suggestionTimer;
let suggestionVersion = 0;

async function request(action, args = []) {
  const response = await fetch(endpoint, {
    method: 'POST', credentials: 'omit', cache: 'no-store',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ action, args }),
    signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) throw new Error('Request failed.');
  const result = await response.json();
  if (!result.ok) throw new Error('Request failed.');
  return result.data;
}

function say(message, error = false) {
  status.textContent = message;
  status.toggleAttribute('data-error', error);
}

async function connect() {
  try {
    const response = await fetch('./deployment.json', { cache: 'no-store' });
    const config = await response.json();
    if (typeof config.appsScriptUrl !== 'string' ||
        !/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[\w-]+\/exec$/.test(config.appsScriptUrl)) {
      say('Submissions will open after the contact spreadsheet is connected.');
      return;
    }
    endpoint = config.appsScriptUrl;
    if ((await request('status')).service !== 'mch-staff-contacts') throw new Error('Unexpected service.');
    submit.disabled = false;
    say('');
  } catch {
    say('The contact form is temporarily unavailable.', true);
  }
}

function clearFieldError(field) {
  field.removeAttribute('aria-invalid');
  const message = document.getElementById('error-' + field.name);
  if (!message) return;
  field.setAttribute('aria-describedby', (field.getAttribute('aria-describedby') || '').split(' ')
    .filter(id => id && id !== message.id).join(' '));
  message.remove();
}

function showErrors(errors) {
  for (const field of Array.from(form.elements).filter(element => element.name)) clearFieldError(field);
  let firstField;
  for (const [key, text] of Object.entries(errors)) {
    const name = key === 'designation' && !otherDesignation.disabled ? otherDesignation.name : key;
    const field = form.elements.namedItem(name);
    if (!field) continue;
    firstField ??= field;
    const message = document.createElement('small');
    message.className = 'field-error';
    message.id = 'error-' + name;
    message.textContent = text;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), message.id].filter(Boolean).join(' '));
    const fieldContainer = field.type === 'checkbox' ? field.closest('fieldset') : field.closest('label') || field.parentElement;
    fieldContainer.append(message);
  }
  firstField?.focus();
}

form.addEventListener('input', event => {
  if (event.target.name) clearFieldError(event.target);
});

function clearSuggestions() {
  clearTimeout(suggestionTimer);
  suggestions.replaceChildren();
  return ++suggestionVersion;
}

function syncDesignation() {
  const isOther = designation.value === '__other__';
  otherFields.hidden = !isOther;
  otherDesignation.disabled = !isOther;
  otherDesignation.required = isOther;
  clearFieldError(otherDesignation);
  clearSuggestions();
}

const designationSearch = document.getElementById('designation-search');
const designationMatches = document.getElementById('designation-matches');
const designationSearchStatus = document.getElementById('designation-search-status');
const presetDesignations = Array.from(designation.options).filter(option => option.value);

function renderDesignationMatches() {
  const terms = designationSearch.value.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  const matches = terms.length ? presetDesignations.filter(option =>
    terms.every(term => option.label.toLowerCase().includes(term))
  ) : [];
  designationMatches.replaceChildren();
  designationMatches.hidden = !matches.length;
  designationSearchStatus.textContent = !terms.length ? '' :
    matches.length ? matches.length + (matches.length === 1 ? ' match' : ' matches') : 'No matches. Choose Other to enter your title.';
  for (const option of matches) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option.label;
    button.addEventListener('click', () => {
      designation.value = option.value;
      designation.dispatchEvent(new Event('change', { bubbles: true }));
      (otherDesignation.disabled ? designation : otherDesignation).focus();
    });
    item.append(button);
    designationMatches.append(item);
  }
}

function clearDesignationSearch() {
  designationSearch.value = '';
  renderDesignationMatches();
}

designationSearch.addEventListener('input', renderDesignationMatches);
designationSearch.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    clearDesignationSearch();
  } else if (event.key === 'ArrowDown' || event.key === 'Enter') {
    event.preventDefault();
    designationMatches.querySelector('button')?.focus();
  }
});
designation.addEventListener('change', () => {
  clearFieldError(designation);
  clearDesignationSearch();
  syncDesignation();
});
syncDesignation();

otherDesignation.addEventListener('input', () => {
  const version = clearSuggestions();
  const query = otherDesignation.value.trim();
  if (!endpoint || query.length < 2) return;
  suggestionTimer = setTimeout(async () => {
    try {
      const matches = await request('designations', [query]);
      if (version !== suggestionVersion || otherDesignation.disabled) return;
      for (const title of matches) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = title;
        button.addEventListener('click', () => {
          otherDesignation.value = title;
          clearSuggestions();
          clearFieldError(otherDesignation);
          otherDesignation.focus();
        });
        const item = document.createElement('li');
        item.append(button);
        suggestions.append(item);
      }
    } catch {
      // Staff can still enter a designation when suggestions are unavailable.
    }
  }, 220);
});
otherDesignation.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' && suggestions.firstElementChild) {
    event.preventDefault();
    suggestions.querySelector('button')?.focus();
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const input = Object.fromEntries(new FormData(form));
  if (!otherDesignation.disabled) input.designation = otherDesignation.value;
  input.consent = form.elements.consent.checked;
  const { values, errors } = mchCheck(input);
  showErrors(errors);
  if (Object.keys(errors).length) {
    say('Review the highlighted fields.', true);
    return;
  }

  submit.disabled = true;
  const fieldsets = Array.from(form.querySelectorAll('fieldset'));
  fieldsets.forEach(fieldset => { fieldset.disabled = true; });
  say('Saving your contact details…');
  try {
    const result = await request('submit', [receipt, { ...values, consent: true }]);
    fieldsets.forEach(fieldset => { fieldset.disabled = false; });
    if (result.errors) {
      showErrors(result.errors);
      say('Review the highlighted fields.', true);
    } else {
      if (result.receipt !== receipt) throw new Error('Submission was not confirmed.');
      form.reset();
      clearDesignationSearch();
      syncDesignation();
      receipt = crypto.randomUUID();
      say('Thank you. Your contact details were saved.');
      document.getElementById('saved-dialog').showModal();
    }
  } catch {
    say('We couldn’t confirm your submission. Please try again.', true);
  } finally {
    submit.disabled = false;
    fieldsets.forEach(fieldset => { fieldset.disabled = false; });
  }
});

const video = document.getElementById('backdrop');
const motion = document.getElementById('motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 600px)');
let pausedByUser = false;

function syncMotion() {
  if (reduced.matches) {
    video.pause();
    motion.hidden = true;
    return;
  }
  if (!video.children.length) {
    const suffix = mobile.matches ? '-mobile' : '';
    for (const format of ['webm', 'mp4']) {
      const source = document.createElement('source');
      source.src = '../media/clinic-at-golden-hour' + suffix + '.' + format + '?motion=90s';
      source.type = 'video/' + format;
      video.append(source);
    }
  }
  if (!pausedByUser) video.play().catch(() => {
    if (!video.error && !reduced.matches) {
      motion.hidden = false;
      motion.textContent = 'Play background';
    }
  });
}
video.addEventListener('playing', () => {
  video.classList.add('playing');
  motion.hidden = false;
  motion.textContent = 'Pause background';
});
motion.addEventListener('click', () => {
  pausedByUser = !video.paused;
  if (pausedByUser) {
    video.pause();
    motion.textContent = 'Play background';
  } else syncMotion();
});
reduced.addEventListener('change', syncMotion);
mobile.addEventListener('change', () => {
  video.classList.remove('playing');
  video.replaceChildren();
  video.load();
  syncMotion();
});
const gate = document.getElementById('entry-gate');
const enterForm = document.getElementById('enter-form');

formEntrance(gate,enterForm,motionPreference=>{
  document.getElementById('page-title').focus({preventScroll:true});
  if(!motionPreference.matches)typeFormDescription([...document.querySelectorAll('[data-type-line]')],motionPreference);
}).show(document.getElementById('page-title').textContent);

syncMotion();
connect();
