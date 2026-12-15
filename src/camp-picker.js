// Source labels are preserved. The data contains only sub-blocks with verified parent IDs.
const campLevels = ['camp', 'block', 'subblock'];
const campLabels = {camp:'Camp', block:'Block', subblock:'Sub-block'};
const campFormats = {
  camp:'Format: Camp 21 or Camp 4 Extension. Use the official name.',
  block:'Format: C21_A (camp code, underscore, block label).',
  subblock:'Format: C21_A01 (camp code, underscore, block label and sub-block number). Preserve official punctuation, for example C20X-D01.'
};
const campKey = value => value.trim().toLowerCase().replace(/[\s_-]+/g, '');
const campUpazilaFor = value => Object.keys(CAMP_UPAZILAS).find(area =>
  CAMP_UPAZILAS[area].some(camp => campKey(camp) === campKey(value))) || '';

function mountCampPicker(fields, enabled, notify) {
  const controls = {};
  const upazila = fields.upazila;
  const inputs = Object.fromEntries(campLevels.map(level => [level, fields[level]]));
  if (campLevels.some(level => !inputs[level])) return () => {};
  const create = tag => document.createElement(tag);
  const other = '__other__';
  let snapshot = '';

  function choices(level) {
    if (level === 'camp') return upazila ? (CAMP_UPAZILAS[upazila.value] || []) : campLocations.map(([name]) => name);
    if (upazila) {
      const known = campUpazilaFor(inputs.camp.value);
      if (!upazila.value || (known && known !== upazila.value)) return [];
    }
    const blocks = campLocations.find(([name]) => campKey(name) === campKey(inputs.camp.value))?.[1] || [];
    return level === 'block' ? blocks.map(([name]) => name) :
      blocks.find(([name]) => campKey(name) === campKey(inputs.block.value))?.[1] || [];
  }

  function fill(level, selection) {
    const {select, search, matches, status} = controls[level];
    const terms = search.value.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
    const values = choices(level);
    const filtered = values.filter(item => terms.every(term => campKey(item.normalize('NFKC')).includes(term)));
    const options = values.filter(item => item === selection || filtered.includes(item));
    select.replaceChildren(new Option('Select ' + campLabels[level].toLowerCase(), ''),
      ...options.map(item => new Option(item, item)), new Option('Other', other));
    select.value = selection;
    matches.replaceChildren();
    matches.hidden = !terms.length;
    status.textContent = terms.length ? (filtered.length
      ? filtered.length + (filtered.length === 1 ? ' match' : ' matches')
      : 'No matches. Choose Other to enter the exact name.') : '';
    if (!terms.length) return;
    for (const item of filtered.length ? filtered : [other]) {
      const row = create('li');
      const choice = create('button');
      choice.type = 'button';
      choice.textContent = item === other ? 'Other' : item;
      choice.addEventListener('click', () => {
        select.value = item;
        select.dispatchEvent(new Event('change'));
        if (item !== other) search.focus();
      });
      row.append(choice);
      matches.append(row);
    }
  }

  function sync(force = false) {
    const active = enabled();
    if (active && upazila && !upazila.value) upazila.value = campUpazilaFor(inputs.camp.value);
    const state = JSON.stringify([active, upazila?.value, ...campLevels.map(level => inputs[level].value)]);
    if (!force && snapshot === state) return;
    snapshot = state;
    for (const [index, level] of campLevels.entries()) {
      const input = inputs[level], ui = controls[level];
      ui.group.hidden = !active;
      if (!active) { ui.manual = false; ui.search.value = ''; }
      const ready = (!upazila || Boolean(upazila.value)) &&
        (index === 0 || Boolean(inputs[campLevels[index - 1]].value.trim()));
      const known = choices(level).find(item => campKey(item) === campKey(input.value));
      const selection = ui.manual ? other : known || (input.value ? other : '');
      fill(level, selection);
      ui.select.disabled = !active || !ready;
      ui.search.disabled = !active || !ready;
      input.hidden = active && (selection !== other || !ready);
      input.required = ui.required && (!active || (ready && selection === other));
      ui.select.required = ui.required && active && ready;
      ui.hint.hidden = !active || !ready || selection !== other;
    }
  }

  for (const [index, level] of campLevels.entries()) {
    const input = inputs[level];
    const group = create('div'), search = create('input'), select = create('select'), hint = create('small');
    const matches = create('ul'), status = create('small');
    group.className = 'camp-picker';
    matches.className = 'camp-matches';
    matches.id = 'camp-matches-' + level;
    matches.setAttribute('aria-label', 'Matching ' + campLabels[level].toLowerCase() + ' choices');
    status.className = 'option-search-status';
    status.setAttribute('role', 'status');
    search.setAttribute('aria-controls', matches.id);
    search.type = 'search';
    input.setAttribute('aria-label', input.getAttribute('aria-label') || 'Exact ' + campLabels[level].toLowerCase());
    search.autocomplete = 'off';
    search.placeholder = 'Search ' + campLabels[level].toLowerCase();
    search.setAttribute('aria-label', search.placeholder);
    select.setAttribute('aria-label', campLabels[level] + ' options');
    hint.textContent = campFormats[level];
    hint.className = 'option-search-status';
    hint.id = 'camp-format-' + level;
    input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));
    group.append(search, status, matches, select, hint);
    input.before(group);
    controls[level] = {group,search,select,hint,matches,status,required:input.required,manual:false};
    search.addEventListener('input', () => fill(level, select.value));
    group.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape' && !matches.hidden) {
        event.preventDefault();
        event.stopPropagation();
        search.value = '';
        fill(level, select.value);
        search.focus();
      } else if (event.target === search && ['Enter', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        const first = matches.querySelector('button');
        if (first) first.focus();
        else select.focus();
      }
    });
    select.addEventListener('change', () => {
      controls[level].manual = select.value === other;
      input.value = controls[level].manual ? '' : select.value;
      search.value = '';
      for (const child of campLevels.slice(index + 1)) {
        inputs[child].value = '';
        controls[child].search.value = '';
        controls[child].manual = false;
      }
      sync(true);
      notify(input);
      if (controls[level].manual) input.focus();
    });
    input.addEventListener('input', () => {
      if (enabled()) {
        for (const child of campLevels.slice(index + 1)) {
          inputs[child].value = '';
          controls[child].manual = false;
          controls[child].search.value = '';
        }
      }
      sync(true);
    });
  }
  if (upazila) upazila.addEventListener('input', () => {
    for (const level of campLevels) {
      inputs[level].value = '';
      controls[level].search.value = '';
      controls[level].manual = false;
    }
    sync(true);
  });
  sync();
  return sync;
}
